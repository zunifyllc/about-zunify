import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';
import {
  createAuthServer,
  extractNeonAuthCookies,
  type CookieOptions,
  type NeonAuthServer,
  type RequestContext,
} from '@neondatabase/auth/server';
import type { AdminPermission, AdminRole, AdminUserProfile } from '../shared/types.js';
import { hasPermission } from '../lib/domain.js';
import {
  getAdminEmail,
  getBootstrapSecret,
  getNeonAuthConfig,
  getSiteUrl,
  isProductionRuntime,
} from './env.js';
import {
  findUserProfileByEmail,
  findUserProfileByNeonAuthId,
  isDatabaseConfigured,
  isSuperAdminBootstrapCompletedDb,
  markSuperAdminBootstrapCompletedDb,
  recordAuditLogDb,
  upsertUserProfileDb,
} from './store.js';

export interface AuthenticatedAdmin {
  id: string;
  neonAuthUserId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  authProvider: 'neon-auth';
}

export interface NeonIdentitySummary {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

export interface AuthedRequest extends Request {
  adminUser?: AuthenticatedAdmin;
}

interface ExpressAuthContext {
  req: Request;
  res: Response;
}

const requestStorage = new AsyncLocalStorage<ExpressAuthContext>();

let cachedAuthServer: NeonAuthServer | null = null;
let cachedAuthConfigKey = '';

function resolveRequestOrigin(req: Request): string {
  const originHeader = req.headers.origin;
  if (typeof originHeader === 'string' && originHeader.trim()) {
    return originHeader.trim();
  }
  const referer = req.headers.referer;
  if (typeof referer === 'string' && referer.trim()) {
    try {
      return new URL(referer).origin;
    } catch {
      // fall through
    }
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (typeof host === 'string' && host.trim()) {
    const proto =
      (typeof req.headers['x-forwarded-proto'] === 'string' && req.headers['x-forwarded-proto']) ||
      (isProductionRuntime() ? 'https' : 'http');
    return `${proto}://${host.split(',')[0].trim()}`;
  }
  return getSiteUrl();
}

function createExpressRequestContext(): RequestContext {
  const ctx = requestStorage.getStore();
  if (!ctx) {
    throw new Error('Neon Auth RequestContext accessed outside an active HTTP request.');
  }
  const { req, res } = ctx;
  return {
    getCookies: () => extractNeonAuthCookies(req.headers.cookie ?? ''),
    setCookie: (name: string, value: string, options: CookieOptions) => {
      if (res.headersSent) return;
      res.cookie(name, value, {
        maxAge: options.maxAge !== undefined ? options.maxAge * 1000 : undefined,
        expires: options.expires,
        path: options.path ?? '/',
        domain: options.domain,
        secure: options.secure ?? isProductionRuntime(),
        httpOnly: options.httpOnly ?? true,
        sameSite: options.sameSite ?? 'lax',
      });
    },
    getHeader: (name: string) => {
      const value = req.headers[name.toLowerCase()];
      if (Array.isArray(value)) return value.join(', ');
      return typeof value === 'string' ? value : null;
    },
    getOrigin: () => resolveRequestOrigin(req),
    getFramework: () => 'express',
  };
}

/**
 * Middleware that binds the current Express req/res into AsyncLocalStorage
 * for official @neondatabase/auth/server RequestContext operations.
 */
export function attachNeonAuthContext(req: Request, res: Response, next: NextFunction): void {
  requestStorage.run({ req, res }, () => next());
}

/**
 * Returns the lazily initialized official @neondatabase/auth/server instance
 * configured strictly from NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET.
 */
export function getNeonAuthServer(): NeonAuthServer | null {
  const cfg = getNeonAuthConfig();
  if (!cfg) return null;

  const key = `${cfg.baseUrl}::${cfg.cookieSecret.length}`;
  if (cachedAuthServer && cachedAuthConfigKey === key) {
    return cachedAuthServer;
  }

  cachedAuthServer = createAuthServer({
    baseUrl: cfg.baseUrl,
    cookieSecret: cfg.cookieSecret,
    context: createExpressRequestContext,
    sameSite: 'lax',
  });
  cachedAuthConfigKey = key;
  return cachedAuthServer;
}

/**
 * Timing-safe string equality check for bootstrap secrets and cron tokens.
 */
export function timingSafeSecretMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Pure policy evaluation for Super Admin bootstrap eligibility so it can be
 * thoroughly unit-tested without live network dependencies.
 */
export function evaluateBootstrapAuthorization(input: {
  neonAuthConfigured: boolean;
  databaseConfigured: boolean;
  alreadyBootstrapped: boolean;
  configuredAdminEmail: string;
  configuredBootstrapSecret: string | null;
  verifiedNeonUser: NeonIdentitySummary | null;
  providedBootstrapSecret: string;
}): { allowed: true } | { allowed: false; status: number; error: string } {
  if (!input.neonAuthConfigured) {
    return {
      allowed: false,
      status: 503,
      error:
        'Official Neon Auth (NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET >= 32 chars) must be configured before activating the Super Admin.',
    };
  }
  if (!input.databaseConfigured) {
    return {
      allowed: false,
      status: 503,
      error:
        'Live Neon PostgreSQL (DATABASE_URL) must be configured before activating the Super Admin.',
    };
  }
  if (input.alreadyBootstrapped) {
    return {
      allowed: false,
      status: 409,
      error: 'Super Admin bootstrap is already completed and permanently disabled.',
    };
  }
  if (!input.configuredBootstrapSecret) {
    return {
      allowed: false,
      status: 503,
      error:
        'ADMIN_BOOTSTRAP_SECRET is not configured on the server. Protected bootstrap authorization is required.',
    };
  }
  if (!input.verifiedNeonUser) {
    return {
      allowed: false,
      status: 401,
      error:
        'Please sign in with your official Neon Auth account first before activating the Super Admin role.',
    };
  }
  if (!input.verifiedNeonUser.emailVerified) {
    return {
      allowed: false,
      status: 403,
      error:
        'Verified Neon Auth email identity is required before activating the Super Admin role.',
    };
  }
  if (input.verifiedNeonUser.email.trim().toLowerCase() !== input.configuredAdminEmail.trim().toLowerCase()) {
    return {
      allowed: false,
      status: 403,
      error: `Super Admin activation is strictly restricted to the authorized administrator email (${input.configuredAdminEmail}).`,
    };
  }
  if (!timingSafeSecretMatch(input.providedBootstrapSecret.trim(), input.configuredBootstrapSecret)) {
    return {
      allowed: false,
      status: 403,
      error: 'Invalid ADMIN_BOOTSTRAP_SECRET. Protected bootstrap authorization failed.',
    };
  }
  return { allowed: true };
}

/**
 * Pure RBAC identity resolution helper that binds a verified Neon Auth user ID
 * to an active application role profile.
 */
export function resolveRbacProfileForNeonUser(input: {
  neonUser: NeonIdentitySummary;
  profileByNeonId: AdminUserProfile | null;
  profileByEmail: AdminUserProfile | null;
}): {
  profile: AdminUserProfile | null;
  needsNeonIdBinding: boolean;
} {
  if (input.profileByNeonId) {
    return {
      profile: input.profileByNeonId.active ? input.profileByNeonId : null,
      needsNeonIdBinding: false,
    };
  }
  // Allow first-login binding ONLY for pre-authorized team invites whose email is verified in Neon Auth
  if (
    input.profileByEmail &&
    input.profileByEmail.active &&
    !input.profileByEmail.neonAuthUserId &&
    input.neonUser.emailVerified &&
    input.profileByEmail.email.toLowerCase() === input.neonUser.email.toLowerCase()
  ) {
    return {
      profile: {
        ...input.profileByEmail,
        neonAuthUserId: input.neonUser.id,
      },
      needsNeonIdBinding: true,
    };
  }
  return { profile: null, needsNeonIdBinding: false };
}

export async function getAuthConfigStatus(): Promise<{
  neonAuthConfigured: boolean;
  databaseConfigured: boolean;
  adminEmail: string;
  bootstrapSecretConfigured: boolean;
  adminBootstrapped: boolean;
  provider: 'Neon Auth';
  status: 'Configured' | 'Unverified';
  detail: string;
}> {
  const neonAuthConfigured = Boolean(getNeonAuthConfig());
  const databaseConfigured = isDatabaseConfigured();
  const bootstrapSecretConfigured = Boolean(getBootstrapSecret());
  const adminBootstrapped = databaseConfigured
    ? await isSuperAdminBootstrapCompletedDb().catch(() => false)
    : false;

  let detail = 'Official Neon Auth and Neon PostgreSQL RBAC are configured.';
  if (!neonAuthConfigured && !databaseConfigured) {
    detail =
      'NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET (32+ chars), and DATABASE_URL are required for official Neon Auth sign-in.';
  } else if (!neonAuthConfigured) {
    detail =
      'NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET (32+ chars) are required for official Neon Auth sign-in.';
  } else if (!databaseConfigured) {
    detail = 'DATABASE_URL is required to map Neon Auth user IDs to About Zunify RBAC roles.';
  }

  return {
    neonAuthConfigured,
    databaseConfigured,
    adminEmail: getAdminEmail(),
    bootstrapSecretConfigured,
    adminBootstrapped,
    provider: 'Neon Auth',
    status: neonAuthConfigured && databaseConfigured ? 'Configured' : 'Unverified',
    detail,
  };
}

/**
 * Validates the incoming request session strictly against official Neon Auth.
 * Never issues or trusts custom tokens or local credentials.
 */
export async function resolveNeonIdentityFromRequest(): Promise<NeonIdentitySummary | null> {
  const authServer = getNeonAuthServer();
  if (!authServer) return null;

  try {
    const result = await authServer.getSession();
    const user = result?.data?.user;
    if (!user || !user.id || !user.email) return null;
    return {
      id: user.id,
      email: user.email.toLowerCase(),
      name: user.name || user.email.split('@')[0],
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

export async function resolveAdminFromRequest(): Promise<AuthenticatedAdmin | null> {
  if (!isDatabaseConfigured()) return null;
  const neonUser = await resolveNeonIdentityFromRequest();
  if (!neonUser) return null;

  const [byNeonId, byEmail] = await Promise.all([
    findUserProfileByNeonAuthId(neonUser.id),
    findUserProfileByEmail(neonUser.email),
  ]);

  const resolved = resolveRbacProfileForNeonUser({
    neonUser,
    profileByNeonId: byNeonId,
    profileByEmail: byEmail,
  });

  if (!resolved.profile) return null;

  if (resolved.needsNeonIdBinding) {
    await upsertUserProfileDb({
      ...resolved.profile,
      neonAuthUserId: neonUser.id,
      lastLoginAt: new Date().toISOString(),
    });
  }

  return {
    id: resolved.profile.id,
    neonAuthUserId: neonUser.id,
    email: resolved.profile.email,
    displayName: resolved.profile.displayName,
    role: resolved.profile.role,
    authProvider: 'neon-auth',
  };
}

/**
 * Same-origin guard for cookie-authenticated state-changing requests.
 */
export function verifySameOriginMutation(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const configuredSiteHost = new URL(getSiteUrl()).host.toLowerCase();
    if (originHost === requestHost || originHost === configuredSiteHost) {
      next();
      return;
    }
  } catch {
    // invalid origin URL
  }
  res.status(403).json({ error: 'Cross-origin request rejected.' });
}

export function requireAdmin(permission?: AdminPermission) {
  return async (req: AuthedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!getNeonAuthConfig() || !isDatabaseConfigured()) {
      res.status(503).json({
        error:
          'Official Neon Auth (NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET) and Neon PostgreSQL (DATABASE_URL) must be configured to access the Admin Console.',
      });
      return;
    }

    const user = await resolveAdminFromRequest();
    if (!user) {
      res.status(401).json({
        error: 'Authentication required. Please sign in with your authorized Neon Auth account.',
      });
      return;
    }
    if (permission && !hasPermission(user.role, permission)) {
      res.status(403).json({
        error: `Access denied. Role "${user.role}" does not hold permission "${permission}".`,
      });
      return;
    }
    req.adminUser = user;
    next();
  };
}

export async function signInWithNeonAuth(
  email: string,
  password: string
): Promise<
  | { ok: true; user: AuthenticatedAdmin; requiresBootstrap: false }
  | { ok: true; neonUser: NeonIdentitySummary; requiresBootstrap: true }
  | { ok: false; status: number; error: string }
> {
  const authServer = getNeonAuthServer();
  if (!authServer) {
    return {
      ok: false,
      status: 503,
      error:
        'Official Neon Auth is not configured. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET (minimum 32 characters).',
    };
  }
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      error: 'Live Neon PostgreSQL (DATABASE_URL) is required for administrator authentication.',
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const signInResult = await authServer.signIn.email({
    email: normalizedEmail,
    password,
  });

  if (signInResult.error || !signInResult.data?.user) {
    return {
      ok: false,
      status: 401,
      error: signInResult.error?.message || 'Invalid Neon Auth email or password.',
    };
  }

  const rawUser = signInResult.data.user;
  const neonUser: NeonIdentitySummary = {
    id: rawUser.id,
    email: rawUser.email.toLowerCase(),
    name: rawUser.name || rawUser.email.split('@')[0],
    emailVerified: Boolean(rawUser.emailVerified),
  };

  const [byNeonId, byEmail] = await Promise.all([
    findUserProfileByNeonAuthId(neonUser.id),
    findUserProfileByEmail(neonUser.email),
  ]);

  const resolved = resolveRbacProfileForNeonUser({
    neonUser,
    profileByNeonId: byNeonId,
    profileByEmail: byEmail,
  });

  if (resolved.profile) {
    const now = new Date().toISOString();
    await upsertUserProfileDb({
      ...resolved.profile,
      neonAuthUserId: neonUser.id,
      lastLoginAt: now,
    });
    await recordAuditLogDb({
      actorEmail: resolved.profile.email,
      actorRole: resolved.profile.role,
      action: 'ADMIN_SIGN_IN',
      resourceType: 'session',
      resourceId: neonUser.id,
      summary: `${resolved.profile.email} authenticated via official Neon Auth (${resolved.profile.role}).`,
    });

    return {
      ok: true,
      requiresBootstrap: false,
      user: {
        id: resolved.profile.id,
        neonAuthUserId: neonUser.id,
        email: resolved.profile.email,
        displayName: resolved.profile.displayName,
        role: resolved.profile.role,
        authProvider: 'neon-auth',
      },
    };
  }

  // If this is the designated Super Admin email and bootstrap is still open, allow bootstrap completion
  const alreadyBootstrapped = await isSuperAdminBootstrapCompletedDb();
  if (!alreadyBootstrapped && neonUser.email === getAdminEmail()) {
    return {
      ok: true,
      requiresBootstrap: true,
      neonUser,
    };
  }

  // Unrestricted administrator registration is strictly disabled — revoke unauthorized session immediately
  await authServer.signOut().catch(() => undefined);
  return {
    ok: false,
    status: 403,
    error:
      'Your Neon Auth account is not assigned an active About Zunify administrator role. Contact the Super Admin.',
  };
}

export async function bootstrapSuperAdmin(input: {
  bootstrapSecret: string;
  displayName?: string;
}): Promise<{ ok: true; user: AuthenticatedAdmin } | { ok: false; status: number; error: string }> {
  const neonAuthConfigured = Boolean(getNeonAuthConfig());
  const databaseConfigured = isDatabaseConfigured();
  const alreadyBootstrapped = databaseConfigured ? await isSuperAdminBootstrapCompletedDb() : false;
  const verifiedNeonUser = neonAuthConfigured ? await resolveNeonIdentityFromRequest() : null;

  const decision = evaluateBootstrapAuthorization({
    neonAuthConfigured,
    databaseConfigured,
    alreadyBootstrapped,
    configuredAdminEmail: getAdminEmail(),
    configuredBootstrapSecret: getBootstrapSecret(),
    verifiedNeonUser,
    providedBootstrapSecret: input.bootstrapSecret ?? '',
  });

  if (!decision.allowed) {
    return { ok: false, status: decision.status, error: decision.error };
  }

  const neonUser = verifiedNeonUser!;
  const now = new Date().toISOString();
  const existing = await findUserProfileByEmail(neonUser.email);

  const superAdminProfile: AdminUserProfile = {
    id: existing?.id ?? `user-${crypto.randomUUID()}`,
    neonAuthUserId: neonUser.id,
    email: neonUser.email,
    displayName: input.displayName?.trim() || neonUser.name || 'Zunify Super Admin',
    role: 'Super Admin',
    active: true,
    authProvider: 'neon-auth',
    createdAt: existing?.createdAt ?? now,
    lastLoginAt: now,
  };

  await upsertUserProfileDb(superAdminProfile);
  await markSuperAdminBootstrapCompletedDb({
    email: superAdminProfile.email,
    neonAuthUserId: neonUser.id,
  });
  await recordAuditLogDb({
    actorEmail: superAdminProfile.email,
    actorRole: 'Super Admin',
    action: 'ADMIN_BOOTSTRAP_CLAIMED',
    resourceType: 'user',
    resourceId: superAdminProfile.id,
    summary: `Super Admin activated for ${superAdminProfile.email} (Neon Auth UID ${neonUser.id}) and bootstrap permanently locked.`,
  });

  return {
    ok: true,
    user: {
      id: superAdminProfile.id,
      neonAuthUserId: neonUser.id,
      email: superAdminProfile.email,
      displayName: superAdminProfile.displayName,
      role: 'Super Admin',
      authProvider: 'neon-auth',
    },
  };
}

export async function signOutWithNeonAuth(): Promise<void> {
  const authServer = getNeonAuthServer();
  if (!authServer) return;
  await authServer.signOut().catch(() => undefined);
}

export async function requestPasswordResetWithNeonAuth(
  email: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const authServer = getNeonAuthServer();
  if (!authServer) {
    return {
      ok: false,
      status: 503,
      error: 'Official Neon Auth is not configured. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET.',
    };
  }
  const redirectTo = `${getSiteUrl()}/sign-in`;
  const result = await authServer.requestPasswordReset({
    email: email.trim().toLowerCase(),
    redirectTo,
  });
  if (result.error) {
    return {
      ok: false,
      status: 400,
      error: result.error.message || 'Unable to send password reset instructions.',
    };
  }
  return { ok: true };
}
