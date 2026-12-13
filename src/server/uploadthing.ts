import path from 'node:path';
import { createRouteHandler, createUploadthing, type FileRouter } from 'uploadthing/express';
import { UTApi, UTFile, UploadThingError } from 'uploadthing/server';
import { hasPermission } from '../lib/domain.js';
import { resolveAdminFromRequest } from './auth.js';
import { getUploadthingToken } from './env.js';

export const ALLOWED_PUBLIC_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/gif',
  'video/mp4',
  'application/pdf',
]);

export const ALLOWED_RESUME_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const MAX_PUBLIC_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_LOGO_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export type UploadthingEndpointKey =
  | 'corporateLogo'
  | 'productLogo'
  | 'productScreenshot'
  | 'homepageImage'
  | 'newsImage'
  | 'privateResume';

export function getUploadthingStatus(): {
  configured: boolean;
  status: 'Configured' | 'Unverified';
  provider: 'Uploadthing';
  detail: string;
} {
  const hasToken = Boolean(getUploadthingToken());
  return {
    configured: hasToken,
    status: hasToken ? 'Configured' : 'Unverified',
    provider: 'Uploadthing',
    detail: hasToken
      ? 'UPLOADTHING_TOKEN is configured for live Uploadthing cloud storage (public assets and private signed resumes).'
      : 'UPLOADTHING_TOKEN is not configured. Uploads are disabled until UPLOADTHING_TOKEN is set (no local filesystem fallback).',
  };
}

export function sanitizeFilename(raw: string): string {
  const base = path.basename(raw).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.slice(0, 120) || 'upload.bin';
}

export function validateUploadInput(input: {
  filename: string;
  mimeType: string;
  base64Content: string;
  isPrivate: boolean;
  category?: string;
}):
  | { ok: true; buffer: Buffer; safeFilename: string; sizeBytes: number }
  | { ok: false; status: number; error: string } {
  const allowed = input.isPrivate ? ALLOWED_RESUME_MIME_TYPES : ALLOWED_PUBLIC_MIME_TYPES;
  if (!allowed.has(input.mimeType)) {
    return {
      ok: false,
      status: 400,
      error: `Unsupported file MIME type "${input.mimeType}".`,
    };
  }

  const cleanBase64 = input.base64Content.includes(',')
    ? input.base64Content.split(',')[1]
    : input.base64Content;

  const buffer = Buffer.from(cleanBase64, 'base64');
  const isLogoCategory =
    input.category === 'Corporate Branding' || input.category === 'Product Logos';
  const maxBytes = input.isPrivate
    ? MAX_RESUME_FILE_BYTES
    : isLogoCategory
      ? MAX_LOGO_FILE_BYTES
      : MAX_PUBLIC_FILE_BYTES;

  if (buffer.length === 0 || buffer.length > maxBytes) {
    return {
      ok: false,
      status: 400,
      error: `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    };
  }

  return {
    ok: true,
    buffer,
    safeFilename: sanitizeFilename(input.filename),
    sizeBytes: buffer.length,
  };
}

let cachedUtApi: UTApi | null = null;
let cachedUtToken = '';

export function getUploadthingApi(): UTApi | null {
  const token = getUploadthingToken();
  if (!token) return null;
  if (cachedUtApi && cachedUtToken === token) {
    return cachedUtApi;
  }
  cachedUtApi = new UTApi({ token });
  cachedUtToken = token;
  return cachedUtApi;
}

/**
 * Official Uploadthing v7 Express FileRouter defining all About Zunify upload routes.
 * Protected by server-side Neon Auth session + RBAC verification.
 */
const f = createUploadthing();

async function requireMediaWriteMiddleware() {
  const admin = await resolveAdminFromRequest();
  if (!admin) {
    throw new UploadThingError({
      code: 'FORBIDDEN',
      message: 'Authentication via official Neon Auth is required to upload media.',
    });
  }
  if (!hasPermission(admin.role, 'media:write')) {
    throw new UploadThingError({
      code: 'FORBIDDEN',
      message: `Role "${admin.role}" does not hold permission "media:write".`,
    });
  }
  return { uploadedBy: admin.email, role: admin.role };
}

export const aboutZunifyUploadRouter = {
  corporateLogo: f({
    image: { maxFileSize: '4MB', maxFileCount: 1 },
  })
    .middleware(async () => ({ ...(await requireMediaWriteMiddleware()), category: 'Corporate Branding' }))
    .onUploadComplete(({ metadata, file }) => ({
      fileKey: file.key,
      url: file.ufsUrl,
      category: metadata.category,
      uploadedBy: metadata.uploadedBy,
    })),

  productLogo: f({
    image: { maxFileSize: '4MB', maxFileCount: 1 },
  })
    .middleware(async () => ({ ...(await requireMediaWriteMiddleware()), category: 'Product Logos' }))
    .onUploadComplete(({ metadata, file }) => ({
      fileKey: file.key,
      url: file.ufsUrl,
      category: metadata.category,
      uploadedBy: metadata.uploadedBy,
    })),

  productScreenshot: f({
    image: { maxFileSize: '8MB', maxFileCount: 6 },
  })
    .middleware(async () => ({ ...(await requireMediaWriteMiddleware()), category: 'Product Screenshots' }))
    .onUploadComplete(({ metadata, file }) => ({
      fileKey: file.key,
      url: file.ufsUrl,
      category: metadata.category,
      uploadedBy: metadata.uploadedBy,
    })),

  homepageImage: f({
    image: { maxFileSize: '8MB', maxFileCount: 1 },
  })
    .middleware(async () => ({ ...(await requireMediaWriteMiddleware()), category: 'Homepage Images' }))
    .onUploadComplete(({ metadata, file }) => ({
      fileKey: file.key,
      url: file.ufsUrl,
      category: metadata.category,
      uploadedBy: metadata.uploadedBy,
    })),

  newsImage: f({
    image: { maxFileSize: '8MB', maxFileCount: 1 },
  })
    .middleware(async () => ({ ...(await requireMediaWriteMiddleware()), category: 'News Images' }))
    .onUploadComplete(({ metadata, file }) => ({
      fileKey: file.key,
      url: file.ufsUrl,
      category: metadata.category,
      uploadedBy: metadata.uploadedBy,
    })),

  privateResume: f({
    pdf: { maxFileSize: '4MB', maxFileCount: 1 },
    'application/msword': { maxFileSize: '4MB', maxFileCount: 1 },
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => ({ category: 'Private Resumes', isPrivate: true }))
    .onUploadComplete(({ file }) => ({
      fileKey: file.key,
      url: file.ufsUrl,
      isPrivate: true,
    })),
} satisfies FileRouter;

export type AboutZunifyUploadRouter = typeof aboutZunifyUploadRouter;

export function createUploadthingExpressRouter() {
  const token = getUploadthingToken();
  return createRouteHandler({
    router: aboutZunifyUploadRouter,
    config: token ? { token } : undefined,
  });
}

/**
 * Uploads a validated file buffer directly to Uploadthing cloud storage via UTApi.
 * Never falls back to local filesystem storage.
 */
export async function uploadFileToUploadthing(input: {
  filename: string;
  mimeType: string;
  base64Content: string;
  isPrivate: boolean;
  category?: string;
}): Promise<
  | {
      ok: true;
      fileKey: string;
      url: string;
      filename: string;
      sizeBytes: number;
    }
  | { ok: false; status: number; error: string }
> {
  const validation = validateUploadInput(input);
  if (!validation.ok) {
    return validation;
  }

  const utapi = getUploadthingApi();
  if (!utapi) {
    return {
      ok: false,
      status: 503,
      error:
        'Uploadthing is not configured (UPLOADTHING_TOKEN is missing). Configure UPLOADTHING_TOKEN for live cloud uploads.',
    };
  }

  try {
    const file = new UTFile([new Uint8Array(validation.buffer)], validation.safeFilename, {
      type: input.mimeType,
    });
    const uploaded = await utapi.uploadFiles(file, {
      acl: input.isPrivate ? 'private' : 'public-read',
    });

    if (uploaded.error || !uploaded.data) {
      return {
        ok: false,
        status: 502,
        error: uploaded.error?.message || 'Uploadthing rejected the file upload.',
      };
    }

    return {
      ok: true,
      fileKey: uploaded.data.key,
      url: uploaded.data.ufsUrl || uploaded.data.url,
      filename: validation.safeFilename,
      sizeBytes: uploaded.data.size || validation.sizeBytes,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Uploadthing upload request failed.';
    return { ok: false, status: 502, error: message };
  }
}

/**
 * Deletes a file permanently from Uploadthing cloud storage using its fileKey.
 */
export async function deleteFileFromUploadthing(
  fileKey: string | null | undefined
): Promise<{ ok: boolean; error?: string }> {
  if (!fileKey) return { ok: true };
  const utapi = getUploadthingApi();
  if (!utapi) {
    return {
      ok: false,
      error: 'UPLOADTHING_TOKEN is not configured; cannot delete remote Uploadthing asset.',
    };
  }
  try {
    const result = await utapi.deleteFiles(fileKey);
    return { ok: Boolean(result.success) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to delete Uploadthing asset.',
    };
  }
}

/**
 * Generates a short-lived signed URL for an authorized administrator downloading
 * a private Uploadthing asset (such as a career applicant resume).
 */
export async function generatePrivateAssetSignedUrl(
  fileKey: string
): Promise<{ ok: true; signedUrl: string } | { ok: false; status: number; error: string }> {
  const utapi = getUploadthingApi();
  if (!utapi) {
    return {
      ok: false,
      status: 503,
      error: 'UPLOADTHING_TOKEN is not configured.',
    };
  }
  try {
    const result = await utapi.generateSignedURL(fileKey, { expiresIn: 300 });
    return { ok: true, signedUrl: result.ufsUrl };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: err instanceof Error ? err.message : 'Unable to generate signed Uploadthing URL.',
    };
  }
}
