/**
 * Centralized standardized environment configuration for About Zunify.
 * Preserves the canonical variable naming convention without duplicates:
 *   NEXT_PUBLIC_SITE_URL
 *   DATABASE_URL
 *   NEON_AUTH_BASE_URL
 *   NEON_AUTH_COOKIE_SECRET
 *   UPLOADTHING_TOKEN
 *   ADMIN_EMAIL
 *   ADMIN_BOOTSTRAP_SECRET
 *   CRON_SECRET
 *   GOOGLE_SITE_VERIFICATION
 */

export const CANONICAL_ENV_VARS = [
  'NEXT_PUBLIC_SITE_URL',
  'DATABASE_URL',
  'NEON_AUTH_BASE_URL',
  'NEON_AUTH_COOKIE_SECRET',
  'UPLOADTHING_TOKEN',
  'ADMIN_EMAIL',
  'ADMIN_BOOTSTRAP_SECRET',
  'CRON_SECRET',
  'GOOGLE_SITE_VERIFICATION',
] as const;

export type CanonicalEnvVar = (typeof CANONICAL_ENV_VARS)[number];

export interface EnvAuditSummary {
  isProduction: boolean;
  siteUrl: string;
  adminEmail: string;
  variables: Record<CanonicalEnvVar, boolean>;
  missingRequiredForProduction: CanonicalEnvVar[];
  neonAuthCookieSecretValid: boolean;
  neonAuthBaseUrlValid: boolean;
}

export function isProductionRuntime(env: NodeJS.ProcessEnv = process.env): boolean {
  return (
    env.NODE_ENV === 'production' ||
    env.VERCEL === '1' ||
    env.VERCEL === 'true' ||
    env.VERCEL_ENV === 'production'
  );
}

export function getSiteUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://about.zunify.site';
  return raw.replace(/\/+$/, '');
}

export function getAdminEmail(env: NodeJS.ProcessEnv = process.env): string {
  return (env.ADMIN_EMAIL?.trim() || 'zunifytechllc@gmail.com').toLowerCase();
}

export function getDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  const val = env.DATABASE_URL?.trim();
  return val && val.length > 0 ? val : null;
}

export function getNeonAuthConfig(env: NodeJS.ProcessEnv = process.env): {
  baseUrl: string;
  cookieSecret: string;
} | null {
  const baseUrl = env.NEON_AUTH_BASE_URL?.trim() || '';
  const cookieSecret = env.NEON_AUTH_COOKIE_SECRET?.trim() || '';
  if (!baseUrl || !cookieSecret) return null;
  if (cookieSecret.length < 32) return null;
  try {
    const parsed = new URL(baseUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  } catch {
    return null;
  }
  return { baseUrl: baseUrl.replace(/\/+$/, ''), cookieSecret };
}

export function getUploadthingToken(env: NodeJS.ProcessEnv = process.env): string | null {
  const token = env.UPLOADTHING_TOKEN?.trim();
  return token && token.length > 0 ? token : null;
}

export function getBootstrapSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = env.ADMIN_BOOTSTRAP_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

export function getCronSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = env.CRON_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

export function getGoogleSiteVerification(env: NodeJS.ProcessEnv = process.env): string {
  return env.GOOGLE_SITE_VERIFICATION?.trim() || '';
}

export function getEnvAudit(env: NodeJS.ProcessEnv = process.env): EnvAuditSummary {
  const baseUrl = env.NEON_AUTH_BASE_URL?.trim() || '';
  const cookieSecret = env.NEON_AUTH_COOKIE_SECRET?.trim() || '';

  let neonAuthBaseUrlValid = false;
  if (baseUrl) {
    try {
      const parsed = new URL(baseUrl);
      neonAuthBaseUrlValid = parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      neonAuthBaseUrlValid = false;
    }
  }

  const variables: Record<CanonicalEnvVar, boolean> = {
    NEXT_PUBLIC_SITE_URL: Boolean(env.NEXT_PUBLIC_SITE_URL?.trim()),
    DATABASE_URL: Boolean(env.DATABASE_URL?.trim()),
    NEON_AUTH_BASE_URL: Boolean(baseUrl),
    NEON_AUTH_COOKIE_SECRET: Boolean(cookieSecret),
    UPLOADTHING_TOKEN: Boolean(env.UPLOADTHING_TOKEN?.trim()),
    ADMIN_EMAIL: Boolean(env.ADMIN_EMAIL?.trim()),
    ADMIN_BOOTSTRAP_SECRET: Boolean(env.ADMIN_BOOTSTRAP_SECRET?.trim()),
    CRON_SECRET: Boolean(env.CRON_SECRET?.trim()),
    GOOGLE_SITE_VERIFICATION: Boolean(env.GOOGLE_SITE_VERIFICATION?.trim()),
  };

  const requiredForProduction: CanonicalEnvVar[] = [
    'NEXT_PUBLIC_SITE_URL',
    'DATABASE_URL',
    'NEON_AUTH_BASE_URL',
    'NEON_AUTH_COOKIE_SECRET',
    'UPLOADTHING_TOKEN',
    'ADMIN_EMAIL',
    'CRON_SECRET',
  ];

  const missingRequiredForProduction = requiredForProduction.filter((k) => !variables[k]);

  return {
    isProduction: isProductionRuntime(env),
    siteUrl: getSiteUrl(env),
    adminEmail: getAdminEmail(env),
    variables,
    missingRequiredForProduction,
    neonAuthCookieSecretValid: cookieSecret.length >= 32,
    neonAuthBaseUrlValid,
  };
}
