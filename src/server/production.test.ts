import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CANONICAL_ENV_VARS,
  getEnvAudit,
  getNeonAuthConfig,
  isProductionRuntime,
} from './env';
import {
  evaluateBootstrapAuthorization,
  resolveRbacProfileForNeonUser,
  timingSafeSecretMatch,
} from './auth';
import {
  getUploadthingStatus,
  uploadFileToUploadthing,
  validateUploadInput,
} from './uploadthing';
import { requireDb, ServiceUnavailableError } from './store';
import type { AdminUserProfile } from '../shared/types';

test('Canonical environment variable list matches the exact 9 standardized keys', () => {
  assert.deepEqual([...CANONICAL_ENV_VARS], [
    'NEXT_PUBLIC_SITE_URL',
    'DATABASE_URL',
    'NEON_AUTH_BASE_URL',
    'NEON_AUTH_COOKIE_SECRET',
    'UPLOADTHING_TOKEN',
    'ADMIN_EMAIL',
    'ADMIN_BOOTSTRAP_SECRET',
    'CRON_SECRET',
    'GOOGLE_SITE_VERIFICATION',
  ]);
});

test('getNeonAuthConfig enforces HTTPS/HTTP base URL and >= 32-char cookie secret', () => {
  assert.equal(getNeonAuthConfig({}), null);
  assert.equal(
    getNeonAuthConfig({
      NEON_AUTH_BASE_URL: 'https://ep-test.neonauth.us-east-1.aws.neon.tech/neondb/auth',
      NEON_AUTH_COOKIE_SECRET: 'too-short-secret',
    }),
    null
  );
  assert.equal(
    getNeonAuthConfig({
      NEON_AUTH_BASE_URL: 'not-a-valid-url',
      NEON_AUTH_COOKIE_SECRET: 'a'.repeat(32),
    }),
    null
  );
  const valid = getNeonAuthConfig({
    NEON_AUTH_BASE_URL: 'https://ep-test.neonauth.us-east-1.aws.neon.tech/neondb/auth/',
    NEON_AUTH_COOKIE_SECRET: 'a'.repeat(32),
  });
  assert.deepEqual(valid, {
    baseUrl: 'https://ep-test.neonauth.us-east-1.aws.neon.tech/neondb/auth',
    cookieSecret: 'a'.repeat(32),
  });
});

test('isProductionRuntime and getEnvAudit detect production and missing required vars accurately', () => {
  assert.equal(isProductionRuntime({ NODE_ENV: 'production' }), true);
  assert.equal(isProductionRuntime({ VERCEL: '1' }), true);
  assert.equal(isProductionRuntime({ NODE_ENV: 'development' }), false);

  const audit = getEnvAudit({ NODE_ENV: 'production' });
  assert.equal(audit.isProduction, true);
  assert.ok(audit.missingRequiredForProduction.includes('DATABASE_URL'));
  assert.ok(audit.missingRequiredForProduction.includes('NEON_AUTH_BASE_URL'));
  assert.ok(audit.missingRequiredForProduction.includes('NEON_AUTH_COOKIE_SECRET'));
  assert.ok(audit.missingRequiredForProduction.includes('UPLOADTHING_TOKEN'));
  assert.ok(audit.missingRequiredForProduction.includes('CRON_SECRET'));
});

test('Super Admin bootstrap authorization requires verified Neon Auth identity, matching email, and ADMIN_BOOTSTRAP_SECRET, and locks permanently once completed', () => {
  const base = {
    neonAuthConfigured: true,
    databaseConfigured: true,
    alreadyBootstrapped: false,
    configuredAdminEmail: 'zunifytechllc@gmail.com',
    configuredBootstrapSecret: 'super-secret-bootstrap-token-999',
    verifiedNeonUser: {
      id: 'neon_usr_12345',
      email: 'zunifytechllc@gmail.com',
      name: 'Zunify Super Admin',
      emailVerified: true,
    },
    providedBootstrapSecret: 'super-secret-bootstrap-token-999',
  };

  assert.equal(evaluateBootstrapAuthorization(base).allowed, true);

  // Already bootstrapped -> 409 permanently disabled
  const locked = evaluateBootstrapAuthorization({ ...base, alreadyBootstrapped: true });
  assert.equal(locked.allowed, false);
  if (!locked.allowed) assert.equal(locked.status, 409);

  // Unverified email -> 403
  const unverified = evaluateBootstrapAuthorization({
    ...base,
    verifiedNeonUser: { ...base.verifiedNeonUser, emailVerified: false },
  });
  assert.equal(unverified.allowed, false);
  if (!unverified.allowed) assert.equal(unverified.status, 403);

  // Wrong email -> 403
  const wrongEmail = evaluateBootstrapAuthorization({
    ...base,
    verifiedNeonUser: { ...base.verifiedNeonUser, email: 'attacker@example.com' },
  });
  assert.equal(wrongEmail.allowed, false);
  if (!wrongEmail.allowed) assert.equal(wrongEmail.status, 403);

  // Wrong secret -> 403
  const wrongSecret = evaluateBootstrapAuthorization({
    ...base,
    providedBootstrapSecret: 'wrong-secret',
  });
  assert.equal(wrongSecret.allowed, false);
  if (!wrongSecret.allowed) assert.equal(wrongSecret.status, 403);

  // Missing server bootstrap secret -> 503
  const missingServerSecret = evaluateBootstrapAuthorization({
    ...base,
    configuredBootstrapSecret: null,
  });
  assert.equal(missingServerSecret.allowed, false);
  if (!missingServerSecret.allowed) assert.equal(missingServerSecret.status, 503);

  // No Neon Auth session -> 401
  const noSession = evaluateBootstrapAuthorization({ ...base, verifiedNeonUser: null });
  assert.equal(noSession.allowed, false);
  if (!noSession.allowed) assert.equal(noSession.status, 401);
});

test('RBAC profile resolution binds verified Neon Auth user IDs and blocks unrestricted registration', () => {
  const invitedEditor: AdminUserProfile = {
    id: 'user-editor-1',
    neonAuthUserId: null,
    email: 'editor@zunify.site',
    displayName: 'Zunify Editor',
    role: 'Editor',
    active: true,
    authProvider: 'neon-auth',
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };

  // Pre-authorized invite binds on verified email sign-in
  const firstSignIn = resolveRbacProfileForNeonUser({
    neonUser: {
      id: 'neon_uid_editor_1',
      email: 'editor@zunify.site',
      name: 'Zunify Editor',
      emailVerified: true,
    },
    profileByNeonId: null,
    profileByEmail: invitedEditor,
  });
  assert.equal(firstSignIn.needsNeonIdBinding, true);
  assert.equal(firstSignIn.profile?.role, 'Editor');
  assert.equal(firstSignIn.profile?.neonAuthUserId, 'neon_uid_editor_1');

  // Unverified email cannot bind pre-authorized invite
  const unverifiedInvite = resolveRbacProfileForNeonUser({
    neonUser: {
      id: 'neon_uid_editor_1',
      email: 'editor@zunify.site',
      name: 'Zunify Editor',
      emailVerified: false,
    },
    profileByNeonId: null,
    profileByEmail: invitedEditor,
  });
  assert.equal(unverifiedInvite.profile, null);

  // Inactive user is denied even when bound by Neon Auth UID
  const inactiveUser = resolveRbacProfileForNeonUser({
    neonUser: {
      id: 'neon_uid_inactive',
      email: 'old@zunify.site',
      name: 'Former User',
      emailVerified: true,
    },
    profileByNeonId: { ...invitedEditor, neonAuthUserId: 'neon_uid_inactive', active: false },
    profileByEmail: null,
  });
  assert.equal(inactiveUser.profile, null);

  // Unknown authenticated Neon user is denied (no unrestricted admin registration)
  const unknownUser = resolveRbacProfileForNeonUser({
    neonUser: {
      id: 'neon_uid_random',
      email: 'stranger@example.com',
      name: 'Stranger',
      emailVerified: true,
    },
    profileByNeonId: null,
    profileByEmail: null,
  });
  assert.equal(unknownUser.profile, null);
});

test('Uploadthing validation enforces MIME allowlists, size limits, and fails closed without UPLOADTHING_TOKEN', async () => {
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString('base64');

  const okCheck = validateUploadInput({
    filename: '../brand logo?.png',
    mimeType: 'image/png',
    base64Content: validPng,
    isPrivate: false,
    category: 'Corporate Branding',
  });
  assert.equal(okCheck.ok, true);
  if (okCheck.ok) {
    assert.equal(okCheck.safeFilename, 'brand_logo_.png');
  }

  // Reject XSS HTML upload
  const badMime = validateUploadInput({
    filename: 'evil.html',
    mimeType: 'text/html',
    base64Content: Buffer.from('<script>alert(1)</script>').toString('base64'),
    isPrivate: false,
  });
  assert.equal(badMime.ok, false);

  // Reject image uploaded to private resume endpoint
  const badResumeMime = validateUploadInput({
    filename: 'photo.png',
    mimeType: 'image/png',
    base64Content: validPng,
    isPrivate: true,
  });
  assert.equal(badResumeMime.ok, false);

  // When UPLOADTHING_TOKEN is not set, upload fails closed with 503 (zero local filesystem fallback)
  if (!process.env.UPLOADTHING_TOKEN) {
    const status = getUploadthingStatus();
    assert.equal(status.configured, false);
    const result = await uploadFileToUploadthing({
      filename: 'logo.png',
      mimeType: 'image/png',
      base64Content: validPng,
      isPrivate: false,
      category: 'Corporate Branding',
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.status, 503);
    }
  }
});

test('Versioned Drizzle migration exists, is non-destructive, and excludes Neon Auth tables and password_hash', () => {
  const migrationPath = path.resolve(process.cwd(), 'drizzle/0000_init_about_zunify.sql');
  assert.equal(fs.existsSync(migrationPath), true, 'Versioned SQL migration must exist');
  const sql = fs.readFileSync(migrationPath, 'utf8');

  assert.ok(sql.includes('CREATE TABLE "products"'));
  assert.ok(sql.includes('CREATE TABLE "product_categories"'));
  assert.ok(sql.includes('CREATE TABLE "user_profiles"'));
  assert.ok(sql.includes('CREATE TABLE "system_flags"'));
  assert.ok(sql.includes('"neon_auth_user_id"'));
  assert.ok(sql.includes('"uploadthing_key"'));
  assert.equal(sql.includes('"password_hash"'), false, 'Custom password_hash must not exist');
  assert.equal(/DROP\s+TABLE/i.test(sql), false, 'Migration must not contain destructive DROP TABLE');
  assert.equal(/neon_auth\./i.test(sql), false, 'Migration must never modify neon_auth schema tables');
});

test('Database repository fails closed when DATABASE_URL is absent for writes and timingSafeSecretMatch works', () => {
  assert.equal(timingSafeSecretMatch('secret-123', 'secret-123'), true);
  assert.equal(timingSafeSecretMatch('secret-123', 'secret-124'), false);
  assert.equal(timingSafeSecretMatch('', ''), false);

  if (!process.env.DATABASE_URL) {
    assert.throws(() => requireDb('save product'), ServiceUnavailableError);
  }
});
