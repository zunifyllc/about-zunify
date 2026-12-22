import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  computeEcosystemStats,
  generateRobotsTxt,
  generateRssXml,
  generateSitemapXml,
  isPubliclyVisibleProduct,
  normalizeSlug,
  sanitizeRichHtml,
  searchPublicCatalog,
  validateLifecycleTransition,
  validatePublicHttpUrl,
} from './src/lib/domain.js';
import {
  PRODUCT_LIFECYCLE_STATUSES,
  PUBLISHING_STATUSES,
  type AdminRole,
  type Article,
  type ContactMessage,
  type InnovationItem,
  type JobApplication,
  type JobListing,
  type LeadershipProfile,
  type MediaAsset,
  type Product,
  type ProductCategory,
  type ProductPlatformSlug,
  type RedirectRule,
  type RoadmapItem,
} from './src/shared/types.js';
import {
  getCronSecret,
  getEnvAudit,
  getGoogleSiteVerification,
  getSiteUrl,
  getUploadthingToken,
  isProductionRuntime,
} from './src/server/env.js';
import { generateLlmsTxt, injectDynamicSeoHtml } from './src/server/seo.js';
import { createInitialSeedData } from './src/shared/seedData.js';
import {
  attachNeonAuthContext,
  bootstrapSuperAdmin,
  getAuthConfigStatus,
  requestPasswordResetWithNeonAuth,
  requireAdmin,
  resolveAdminFromRequest,
  resolveNeonIdentityFromRequest,
  signInWithNeonAuth,
  signOutWithNeonAuth,
  timingSafeSecretMatch,
  verifySameOriginMutation,
  type AuthedRequest,
} from './src/server/auth.js';
import {
  checkNeonDatabaseHealth,
  deleteArticleDb,
  deleteCategoryDb,
  deleteInnovationDb,
  deleteJobListingDb,
  deleteLeadershipDb,
  deleteMediaAssetDb,
  deleteProductDb,
  deleteRedirectDb,
  deleteRoadmapDb,
  getMediaAssetByIdDb,
  isDatabaseConfigured,
  loadStoreSnapshot,
  recordAuditLogDb,
  replaceFooterColumnsDb,
  replaceHomepageSectionsDb,
  replaceNavigationItemsDb,
  saveSettingsDb,
  ServiceUnavailableError,
  unsubscribeByTokenDb,
  upsertArticleDb,
  upsertCategoryDb,
  upsertCommitmentDb,
  upsertContactMessageDb,
  upsertInnovationDb,
  upsertJobApplicationDb,
  upsertJobListingDb,
  upsertLeadershipDb,
  upsertMediaAssetDb,
  upsertNewsletterSubscriberDb,
  upsertPageDb,
  upsertProductDb,
  upsertProductSubscriptionDb,
  upsertRedirectDb,
  upsertRoadmapDb,
  upsertUserProfileDb,
} from './src/server/store.js';
import {
  createUploadthingExpressRouter,
  deleteFileFromUploadthing,
  generatePrivateAssetSignedUrl,
  getUploadthingStatus,
  uploadFileToUploadthing,
} from './src/server/uploadthing.js';
import { ensureNeonDatabaseReady } from './src/db/ensureReady.js';

const PORT = Number(process.env.PORT || 3000);

// --- Basic sliding-window in-memory rate limiter for public write & auth routes ---
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please try again in a moment.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function sanitizePlainText(raw: string): string {
  return raw.replace(/<[^>]*>/g, '').trim();
}

function csvCell(val: string | number | boolean | null | undefined): string {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

// --- Zod Schemas ---

const newsletterSchema = z.object({
  email: z.string().trim().email().max(254),
  name: z.string().trim().max(120).optional().default(''),
  source: z.string().trim().max(80).optional().default('homepage'),
  consent: z.boolean().refine((v) => v === true, 'Consent is required'),
});

const productSubSchema = z.object({
  email: z.string().trim().email().max(254),
  subscriptionType: z.enum(['launch', 'updates']).optional().default('launch'),
  consent: z.boolean().refine((v) => v === true, 'Consent is required'),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  category: z.enum([
    'General Enquiries',
    'Product Support',
    'Business Partnerships',
    'Media Enquiries',
    'Career Enquiries',
    'Feedback',
    'Report a Problem',
  ]),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
});

const jobApplicationSchema = z.object({
  applicantName: z.string().trim().min(2).max(120),
  applicantEmail: z.string().trim().email().max(254),
  portfolioUrl: z.string().trim().max(500).optional().default(''),
  coverNote: z.string().trim().min(10).max(5000),
  resume: z
    .object({
      filename: z.string().min(1).max(200),
      mimeType: z.string().min(1).max(120),
      base64Content: z.string().min(1),
    })
    .optional(),
  resumeFilename: z.string().min(1).max(200).optional(),
  resumeMimeType: z.string().min(1).max(120).optional(),
  resumeBase64: z.string().min(1).optional(),
});

const productMutationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(4).max(240),
  shortDescription: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(20).max(5000),
  categorySlug: z.string().trim().min(2).max(80),
  lifecycleStatus: z.enum(PRODUCT_LIFECYCLE_STATUSES as [string, ...string[]]),
  publishingStatus: z.enum(PUBLISHING_STATUSES as [string, ...string[]]),
  platforms: z.array(z.string()).min(1),
  featured: z.boolean().optional().default(false),
  showInLauncher: z.boolean().optional().default(true),
  launcherOrder: z.number().int().min(0).max(500).optional(),
  displayOrder: z.number().int().min(0).max(500).optional(),
  accentColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#1A73E8'),
  secondaryColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#E8F0FE'),
  iconKey: z.string().trim().min(1).max(60).optional().default('tool'),
  officialUrl: z.string().trim().max(500).nullable().optional(),
  expectedLaunchDate: z.string().trim().max(60).nullable().optional(),
  launchDateConfirmed: z.boolean().optional().default(false),
  systemRequirements: z.string().trim().max(500).optional().default('Modern web browser'),
  intendedAudience: z.array(z.string().trim().max(120)).optional().default([]),
  benefits: z.array(z.string().trim().max(300)).optional().default([]),
  features: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string().trim().min(1).max(160),
        description: z.string().trim().min(1).max(600),
        isAvailable: z.boolean().optional().default(false),
      })
    )
    .optional(),
  faqs: z
    .array(
      z.object({
        id: z.string().optional(),
        question: z.string().trim().min(1).max(300),
        answer: z.string().trim().min(1).max(1500),
      })
    )
    .optional(),
  releases: z
    .array(
      z.object({
        id: z.string().optional(),
        version: z.string().trim().min(1).max(40),
        title: z.string().trim().min(1).max(180),
        notes: z.string().trim().min(1).max(2000),
        releasedAt: z.string().optional(),
      })
    )
    .optional(),
  downloads: z
    .array(
      z.object({
        id: z.string().optional(),
        platform: z.string(),
        label: z.string().trim().min(1).max(120),
        url: z.string().trim().min(1).max(500),
        version: z.string().trim().max(40).optional(),
        checksum: z.string().trim().max(128).optional(),
      })
    )
    .optional(),
  screenshots: z.array(z.string().trim().max(500)).optional(),
  promoVideoUrl: z.string().trim().max(500).nullable().optional(),
  relatedSlugs: z.array(z.string().trim().max(120)).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  statusChangeNote: z.string().trim().max(400).optional(),
  statusNote: z.string().trim().max(400).optional(),
});

const articleMutationSchema = z.object({
  title: z.string().trim().min(4).max(220),
  slug: z.string().trim().min(2).max(180).optional(),
  excerpt: z.string().trim().min(10).max(500),
  contentHtml: z.string().trim().min(10).max(40000),
  featuredImage: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('/src/assets/images/news_ecosystem_launch_1796902285924.jpg'),
  authorName: z.string().trim().min(2).max(120).optional().default('About Zunify Editorial'),
  authorRole: z.string().trim().min(2).max(120).optional().default('Zunify Communications'),
  categorySlug: z.string().trim().min(2).max(80),
  categoryName: z.string().trim().min(2).max(100),
  tags: z.array(z.string().trim().max(50)).optional().default([]),
  readingTimeMinutes: z.number().int().min(1).max(60).optional().default(4),
  publishingStatus: z.enum(PUBLISHING_STATUSES as [string, ...string[]]),
  isPressRelease: z.boolean().optional().default(false),
  relatedProductSlugs: z.array(z.string().trim().max(120)).optional().default([]),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  publishedAt: z.string().nullable().optional(),
});

export async function createApp(): Promise<express.Express> {
  if (isDatabaseConfigured()) {
    try {
      const dbInit = await ensureNeonDatabaseReady();
      if (dbInit.migrated || dbInit.seeded) {
        console.log('[About Zunify] Neon PostgreSQL ready:', dbInit);
      }
    } catch (err) {
      console.error(
        '[About Zunify] Neon PostgreSQL startup migration/seed check failed:',
        err instanceof Error ? err.message : err
      );
    }
  }

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers middleware
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProductionRuntime()) {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    }
    next();
  });

  // Bind official Neon Auth per-request AsyncLocalStorage context
  app.use(attachNeonAuthContext);

  // Mount official Uploadthing v7 Express RouteHandler BEFORE express.json()
  let cachedUploadthingRouter: ReturnType<typeof createUploadthingExpressRouter> | null = null;
  let cachedUploadthingTokenKey = '';
  app.use('/api/uploadthing', (req, res, next) => {
    const token = getUploadthingToken();
    if (!token) {
      res.status(503).json({
        error:
          'Uploadthing is not configured (UPLOADTHING_TOKEN is missing). Configure UPLOADTHING_TOKEN to enable cloud uploads.',
        configured: false,
      });
      return;
    }
    // Guard against empty POST requests which cause uploadthing/express Effect FiberFailure on Express 4
    if (req.method === 'POST') {
      const contentLength = Number(req.headers['content-length'] || '0');
      const hasTransferEncoding = Boolean(req.headers['transfer-encoding']);
      if (!hasTransferEncoding && (!Number.isFinite(contentLength) || contentLength <= 0)) {
        res.status(400).json({
          error: 'Uploadthing POST requests require a valid JSON payload and route slug.',
        });
        return;
      }
    }
    if (!cachedUploadthingRouter || cachedUploadthingTokenKey !== token) {
      cachedUploadthingRouter = createUploadthingExpressRouter();
      cachedUploadthingTokenKey = token;
    }
    try {
      cachedUploadthingRouter(req, res, next);
    } catch (err) {
      next(err);
    }
  });

  app.use(express.json({ limit: '12mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Same-origin CSRF guard on cookie-authenticated mutations
  app.use('/api', verifySameOriginMutation);

  // Dynamic redirects middleware (only when Neon PostgreSQL is configured)
  app.use(
    asyncHandler(async (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/src') || req.path.startsWith('/assets')) {
        next();
        return;
      }
      if (!isDatabaseConfigured()) {
        next();
        return;
      }
      try {
        const store = await loadStoreSnapshot();
        const match = store.redirects.find((r) => r.enabled && r.fromPath === req.path);
        if (
          match &&
          match.toPath &&
          (match.toPath.startsWith('/') || validatePublicHttpUrl(match.toPath).valid)
        ) {
          res.redirect(match.statusCode, match.toPath);
          return;
        }
      } catch {
        // Proceed cleanly
      }
      next();
    })
  );

  // =========================================================================
  // HEALTH & PROTECTED CRON ENDPOINTS
  // =========================================================================

  app.get(
    '/api/health',
    asyncHandler(async (_req, res) => {
      const [dbHealth, authStatus] = await Promise.all([
        checkNeonDatabaseHealth(),
        getAuthConfigStatus(),
      ]);
      const uploadHealth = getUploadthingStatus();
      const envAudit = getEnvAudit();

      const healthy =
        !envAudit.isProduction ||
        (dbHealth.status === 'Verified' &&
          authStatus.neonAuthConfigured &&
          uploadHealth.configured);

      res.status(healthy ? 200 : 503).json({
        ok: healthy,
        site: 'About Zunify',
        domain: getSiteUrl(),
        timestamp: new Date().toISOString(),
        runtime: {
          production: envAudit.isProduction,
          missingRequiredForProduction: envAudit.missingRequiredForProduction,
        },
        services: {
          database: dbHealth,
          auth: {
            status: authStatus.status,
            provider: authStatus.provider,
            neonAuthConfigured: authStatus.neonAuthConfigured,
            databaseConfigured: authStatus.databaseConfigured,
            adminBootstrapped: authStatus.adminBootstrapped,
            bootstrapSecretConfigured: authStatus.bootstrapSecretConfigured,
            detail: authStatus.detail,
          },
          storage: uploadHealth,
        },
      });
    })
  );

  app.get(
    '/api/cron/maintenance',
    asyncHandler(async (req, res) => {
      const configuredCronSecret = getCronSecret();
      if (!configuredCronSecret) {
        res.status(503).json({ error: 'CRON_SECRET is not configured on the server.' });
        return;
      }
      const authHeader = req.headers.authorization ?? '';
      const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!timingSafeSecretMatch(provided, configuredCronSecret)) {
        res.status(401).json({ error: 'Unauthorized cron invocation.' });
        return;
      }

      const [dbHealth, authStatus] = await Promise.all([
        checkNeonDatabaseHealth(),
        getAuthConfigStatus(),
      ]);
      const uploadHealth = getUploadthingStatus();

      res.json({
        ok: true,
        ranAt: new Date().toISOString(),
        checks: {
          database: dbHealth.status,
          auth: authStatus.status,
          storage: uploadHealth.status,
        },
      });
    })
  );

  // =========================================================================
  // PUBLIC READ ENDPOINTS
  // =========================================================================

  app.get(
    '/api/bootstrap',
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const publicProducts = store.products.filter(isPubliclyVisibleProduct);
      const publicArticles = store.articles.filter((a) => a.publishingStatus === 'Published');
      const publicInnovation = store.innovation.filter((i) => i.publishingStatus === 'Published');
      const publicRoadmap = store.roadmap.filter((r) => r.publishingStatus === 'Published');
      const publicLeadership = store.leadership.filter((l) => l.isPublished);
      const publicJobs = store.jobListings.filter((j) => j.publishingStatus === 'Published');

      const stats = computeEcosystemStats({
        products: publicProducts,
        categories: store.categories,
        platforms: store.platforms,
        articles: store.articles,
        newsletterSubscribers: store.newsletterSubscribers,
        productSubscriptions: store.productSubscriptions,
        contactMessages: store.contactMessages,
        jobListings: publicJobs,
        jobApplications: store.jobApplications,
        mediaAssets: store.mediaAssets,
      });

      res.json({
        settings: store.settings,
        categories: store.categories,
        platforms: store.platforms,
        products: publicProducts,
        homepageSections: store.homepageSections
          .filter((s) => s.enabled)
          .sort((a, b) => a.displayOrder - b.displayOrder),
        navigationItems: store.navigationItems
          .filter((n) => n.enabled)
          .sort((a, b) => a.displayOrder - b.displayOrder),
        footerColumns: store.footerColumns.sort((a, b) => a.displayOrder - b.displayOrder),
        leadership: publicLeadership,
        commitments: store.commitments.sort((a, b) => a.displayOrder - b.displayOrder),
        innovation: publicInnovation,
        roadmap: publicRoadmap,
        articles: publicArticles,
        pages: store.pages,
        jobListings: publicJobs,
        stats,
      });
    })
  );

  app.get(
    '/api/search',
    asyncHandler(async (req, res) => {
      const q = String(req.query.q || '').trim().slice(0, 120);
      const store = await loadStoreSnapshot();
      const results = searchPublicCatalog(q, {
        products: store.products.filter(isPubliclyVisibleProduct),
        categories: store.categories,
        articles: store.articles.filter((a) => a.publishingStatus === 'Published'),
        innovation: store.innovation.filter((i) => i.publishingStatus === 'Published'),
        commitments: store.commitments,
        pages: store.pages,
      });
      res.json({ query: q, results });
    })
  );

  app.get(
    '/api/pages/:slug',
    asyncHandler(async (req, res) => {
      const store = await loadStoreSnapshot();
      const page = store.pages.find((p) => p.slug === req.params.slug);
      if (!page) {
        res.status(404).json({ error: 'Page not found.' });
        return;
      }
      res.json({ page });
    })
  );

  app.get(
    '/api/products/:slug',
    asyncHandler(async (req, res) => {
      const store = await loadStoreSnapshot();
      const product = store.products.find(
        (p) => p.slug === req.params.slug && isPubliclyVisibleProduct(p)
      );
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product });
    })
  );

  app.get(
    '/api/careers',
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const jobs = store.jobListings.filter((j) => j.publishingStatus === 'Published');
      res.json({ jobs });
    })
  );

  app.get(
    '/api/careers/:slug',
    asyncHandler(async (req, res) => {
      const store = await loadStoreSnapshot();
      const job = store.jobListings.find(
        (j) => j.slug === req.params.slug && j.publishingStatus === 'Published'
      );
      if (!job) {
        res.status(404).json({ error: 'Career opening not found.' });
        return;
      }
      res.json({ job });
    })
  );

  // =========================================================================
  // PUBLIC FORM ENDPOINTS (Persisted exclusively to Neon PostgreSQL + Uploadthing)
  // =========================================================================

  app.post(
    '/api/newsletter/subscribe',
    rateLimit(15, 60_000),
    asyncHandler(async (req, res) => {
      const parsed = newsletterSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email address.' });
        return;
      }

      const email = parsed.data.email.toLowerCase();
      const now = new Date().toISOString();
      const subscriber = {
        id: `news-${crypto.randomUUID()}`,
        email,
        name: sanitizePlainText(parsed.data.name),
        status: 'active' as const,
        consentRecordedAt: now,
        unsubscribeToken: crypto.randomBytes(20).toString('hex'),
        source: sanitizePlainText(parsed.data.source || 'homepage'),
      };

      await upsertNewsletterSubscriberDb(subscriber);

      res.status(201).json({
        ok: true,
        message: 'Thank you for subscribing to official About Zunify updates.',
        unsubscribeUrl: `/unsubscribe?token=${subscriber.unsubscribeToken}`,
      });
    })
  );

  app.post(
    '/api/products/:slug/subscribe',
    rateLimit(20, 60_000),
    asyncHandler(async (req, res) => {
      const parsed = productSubSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid subscription request.' });
        return;
      }

      const store = await loadStoreSnapshot();
      const product = store.products.find(
        (p) => p.slug === req.params.slug && isPubliclyVisibleProduct(p)
      );
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const email = parsed.data.email.toLowerCase();
      const token = crypto.randomBytes(20).toString('hex');
      await upsertProductSubscriptionDb({
        id: `psub-${crypto.randomUUID()}`,
        productId: product.id,
        email,
        subscriptionType: parsed.data.subscriptionType,
        status: 'active',
        unsubscribeToken: token,
        consentRecordedAt: new Date().toISOString(),
      });

      res.status(201).json({
        ok: true,
        message: `You are subscribed to launch notifications for ${product.name}.`,
        unsubscribeToken: token,
        unsubscribeUrl: `/unsubscribe?token=${token}`,
      });
    })
  );

  const handleUnsubscribe = asyncHandler(async (req, res) => {
    const token = String(req.body?.token || req.query.token || '').trim();
    if (!token) {
      res.status(400).json({ error: 'Missing unsubscribe token.' });
      return;
    }

    const removed = await unsubscribeByTokenDb(token);
    if (!removed) {
      res.status(404).json({ error: 'Unsubscribe link not found or already expired.' });
      return;
    }

    res.json({ ok: true, message: 'You have been unsubscribed from About Zunify email updates.' });
  });

  app.post('/api/unsubscribe', rateLimit(30, 60_000), handleUnsubscribe);
  app.post('/api/products/unsubscribe', rateLimit(30, 60_000), handleUnsubscribe);

  app.post(
    '/api/contact',
    rateLimit(10, 60_000),
    asyncHandler(async (req, res) => {
      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all required fields.' });
        return;
      }

      const entry: ContactMessage = {
        id: `msg-${crypto.randomUUID()}`,
        name: sanitizePlainText(parsed.data.name),
        email: parsed.data.email.toLowerCase(),
        category: parsed.data.category,
        subject: sanitizePlainText(parsed.data.subject),
        message: sanitizePlainText(parsed.data.message),
        status: 'New',
        internalNotes: '',
        createdAt: new Date().toISOString(),
      };

      await upsertContactMessageDb(entry);

      res.status(201).json({
        ok: true,
        message: 'Your message has been received by Zunify LLC. We will review and respond as appropriate.',
        id: entry.id,
      });
    })
  );

  app.post(
    '/api/careers/:slug/apply',
    rateLimit(8, 60_000),
    asyncHandler(async (req, res) => {
      const parsed = jobApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid application payload.' });
        return;
      }

      const store = await loadStoreSnapshot();
      const job = store.jobListings.find(
        (j) => j.slug === req.params.slug && j.publishingStatus === 'Published'
      );
      if (!job) {
        res.status(404).json({ error: 'Job listing not found or no longer accepting applications.' });
        return;
      }

      if (parsed.data.portfolioUrl && !validatePublicHttpUrl(parsed.data.portfolioUrl).valid) {
        res.status(400).json({ error: 'Portfolio URL must be a valid public HTTP/HTTPS address.' });
        return;
      }

      let resumeAssetId: string | null = null;
      let resumeFilename: string | null = null;

      const resumeInput =
        parsed.data.resume ??
        (parsed.data.resumeFilename && parsed.data.resumeMimeType && parsed.data.resumeBase64
          ? {
              filename: parsed.data.resumeFilename,
              mimeType: parsed.data.resumeMimeType,
              base64Content: parsed.data.resumeBase64,
            }
          : null);

      if (resumeInput) {
        const uploaded = await uploadFileToUploadthing({
          filename: resumeInput.filename,
          mimeType: resumeInput.mimeType,
          base64Content: resumeInput.base64Content,
          isPrivate: true,
          category: 'Private Resumes',
        });
        if (!uploaded.ok) {
          res.status(uploaded.status).json({ error: uploaded.error });
          return;
        }
        const asset: MediaAsset = {
          id: `media-${crypto.randomUUID()}`,
          filename: uploaded.filename,
          url: uploaded.url,
          uploadthingKey: uploaded.fileKey,
          mimeType: resumeInput.mimeType,
          sizeBytes: uploaded.sizeBytes,
          folder: 'private-resumes',
          category: 'Private Resumes',
          altText: `Resume for ${sanitizePlainText(parsed.data.applicantName)}`,
          isPrivate: true,
          storageProvider: 'uploadthing',
          usedBy: [`job-application:${job.slug}`],
          uploadedBy: parsed.data.applicantEmail.toLowerCase(),
          createdAt: new Date().toISOString(),
        };
        await upsertMediaAssetDb(asset);
        resumeAssetId = asset.id;
        resumeFilename = asset.filename;
      }

      const application: JobApplication = {
        id: `app-${crypto.randomUUID()}`,
        jobId: job.id,
        jobTitle: job.title,
        applicantName: sanitizePlainText(parsed.data.applicantName),
        applicantEmail: parsed.data.applicantEmail.toLowerCase(),
        portfolioUrl: parsed.data.portfolioUrl,
        coverNote: sanitizePlainText(parsed.data.coverNote),
        resumeAssetId,
        resumeFilename,
        status: 'Received',
        createdAt: new Date().toISOString(),
      };

      await upsertJobApplicationDb(application);

      res.status(201).json({
        ok: true,
        message: `Application submitted for ${job.title}.`,
        id: application.id,
      });
    })
  );

  // =========================================================================
  // OFFICIAL NEON AUTH ENDPOINTS (Zero custom scrypt / zero custom tokens)
  // =========================================================================

  app.get(
    '/api/auth/status',
    asyncHandler(async (_req, res) => {
      const [status, admin, neonUser] = await Promise.all([
        getAuthConfigStatus(),
        resolveAdminFromRequest(),
        resolveNeonIdentityFromRequest(),
      ]);
      const pendingBootstrap = Boolean(
        !admin &&
          neonUser &&
          !status.adminBootstrapped &&
          neonUser.email.toLowerCase() === status.adminEmail.toLowerCase()
      );
      res.json({
        ...status,
        authenticated: Boolean(admin),
        user: admin,
        pendingBootstrap,
        neonUser: pendingBootstrap ? neonUser : null,
      });
    })
  );

  app.get(
    '/api/auth/session',
    asyncHandler(async (_req, res) => {
      const [status, admin, neonUser] = await Promise.all([
        getAuthConfigStatus(),
        resolveAdminFromRequest(),
        resolveNeonIdentityFromRequest(),
      ]);

      const pendingBootstrap = Boolean(
        !admin &&
          neonUser &&
          !status.adminBootstrapped &&
          neonUser.email.toLowerCase() === status.adminEmail.toLowerCase()
      );

      res.json({
        authenticated: Boolean(admin),
        user: admin,
        neonUser: pendingBootstrap ? neonUser : null,
        pendingBootstrap,
        ...status,
      });
    })
  );

  app.post(
    '/api/auth/sign-in',
    rateLimit(15, 60_000),
    asyncHandler(async (req, res) => {
      const schemaBody = z.object({
        email: z.string().trim().email(),
        password: z.string().min(1),
      });
      const parsed = schemaBody.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please provide a valid email and password.' });
        return;
      }

      const result = await signInWithNeonAuth(parsed.data.email, parsed.data.password);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }

      if (result.requiresBootstrap) {
        res.json({
          ok: true,
          authenticated: false,
          requiresBootstrap: true,
          neonUser: result.neonUser,
          message:
            'Neon Auth identity verified. Complete one-time Super Admin activation with your ADMIN_BOOTSTRAP_SECRET.',
        });
        return;
      }

      res.json({
        ok: true,
        authenticated: true,
        requiresBootstrap: false,
        user: result.user,
      });
    })
  );

  app.post(
    '/api/auth/bootstrap',
    rateLimit(10, 60_000),
    asyncHandler(async (req, res) => {
      const schemaBody = z.object({
        bootstrapSecret: z.string().trim().min(1),
        displayName: z.string().trim().min(2).max(120).optional(),
      });
      const parsed = schemaBody.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'ADMIN_BOOTSTRAP_SECRET is required to complete Super Admin activation.',
        });
        return;
      }

      const result = await bootstrapSuperAdmin({
        bootstrapSecret: parsed.data.bootstrapSecret,
        displayName: parsed.data.displayName,
      });

      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }

      res.status(201).json({
        ok: true,
        authenticated: true,
        user: result.user,
        message: 'Super Admin activated and bootstrap permanently locked.',
      });
    })
  );

  app.post(
    '/api/auth/sign-out',
    asyncHandler(async (_req, res) => {
      await signOutWithNeonAuth();
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/auth/forgot-password',
    rateLimit(10, 60_000),
    asyncHandler(async (req, res) => {
      const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      const result = await requestPasswordResetWithNeonAuth(parsed.data.email);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json({
        ok: true,
        message:
          'If an active Neon Auth administrator account exists for that email, password reset instructions have been initiated via Neon Auth.',
      });
    })
  );

  // =========================================================================
  // ADMIN CONSOLE API (Official Neon Auth + RBAC + Neon PostgreSQL persisted)
  // =========================================================================

  app.get(
    '/api/admin/overview',
    requireAdmin(),
    asyncHandler(async (req: AuthedRequest, res) => {
      const [store, dbHealth, authStatus] = await Promise.all([
        loadStoreSnapshot(),
        checkNeonDatabaseHealth(),
        getAuthConfigStatus(),
      ]);
      const uploadHealth = getUploadthingStatus();
      const stats = computeEcosystemStats({
        products: store.products,
        categories: store.categories,
        platforms: store.platforms,
        articles: store.articles,
        newsletterSubscribers: store.newsletterSubscribers,
        productSubscriptions: store.productSubscriptions,
        contactMessages: store.contactMessages,
        jobListings: store.jobListings,
        jobApplications: store.jobApplications,
        mediaAssets: store.mediaAssets,
      });

      res.json({
        user: req.adminUser,
        stats,
        recentActivity: store.auditLogs.slice(0, 120),
        health: {
          database: dbHealth,
          auth: authStatus,
          storage: uploadHealth,
        },
        data: {
          settings: store.settings,
          categories: store.categories,
          platforms: store.platforms,
          products: store.products,
          homepageSections: store.homepageSections,
          navigationItems: store.navigationItems,
          footerColumns: store.footerColumns,
          leadership: store.leadership,
          commitments: store.commitments,
          innovation: store.innovation,
          roadmap: store.roadmap,
          articles: store.articles,
          pages: store.pages,
          mediaAssets: store.mediaAssets,
          newsletterSubscribers: store.newsletterSubscribers,
          productSubscriptions: store.productSubscriptions,
          contactMessages: store.contactMessages,
          jobListings: store.jobListings,
          jobApplications: store.jobApplications,
          redirects: store.redirects,
          users: store.users,
        },
      });
    })
  );

  // --- Products CRUD ---

  app.post(
    '/api/admin/products',
    requireAdmin('products:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = productMutationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product payload.' });
        return;
      }

      const data = parsed.data;
      const officialCheck = validatePublicHttpUrl(data.officialUrl);
      if (!officialCheck.valid) {
        res.status(400).json({ error: officialCheck.error || 'Invalid official product URL.' });
        return;
      }
      const promoCheck = validatePublicHttpUrl(data.promoVideoUrl);
      if (!promoCheck.valid) {
        res.status(400).json({ error: promoCheck.error || 'Invalid promo video URL.' });
        return;
      }

      const transition = validateLifecycleTransition(
        { lifecycleStatus: 'Coming Soon', officialUrl: officialCheck.normalized },
        data.lifecycleStatus as Product['lifecycleStatus'],
        officialCheck.normalized
      );
      if (!transition.allowed) {
        res.status(400).json({ error: transition.reason });
        return;
      }

      const store = await loadStoreSnapshot();
      const slug = normalizeSlug(data.slug || data.name);
      if (!slug || store.products.some((p) => p.slug === slug)) {
        res.status(409).json({ error: `A product with slug "${slug}" already exists.` });
        return;
      }

      const now = new Date().toISOString();
      const newProduct: Product = {
        id: `prod-${crypto.randomUUID()}`,
        slug,
        name: sanitizePlainText(data.name),
        tagline: sanitizePlainText(data.tagline),
        shortDescription: sanitizePlainText(data.shortDescription),
        overview: sanitizePlainText(data.overview),
        categorySlug: data.categorySlug,
        lifecycleStatus: data.lifecycleStatus as Product['lifecycleStatus'],
        publishingStatus: data.publishingStatus as Product['publishingStatus'],
        platforms: data.platforms as ProductPlatformSlug[],
        featured: data.featured,
        showInLauncher: data.showInLauncher,
        launcherOrder: data.launcherOrder ?? store.products.length + 1,
        displayOrder: data.displayOrder ?? store.products.length + 1,
        accentColor: data.accentColor,
        secondaryColor: data.secondaryColor,
        iconKey: data.iconKey,
        officialUrl: officialCheck.normalized,
        expectedLaunchDate: data.expectedLaunchDate || null,
        launchDateConfirmed: data.launchDateConfirmed,
        systemRequirements: sanitizePlainText(data.systemRequirements),
        intendedAudience: data.intendedAudience.map(sanitizePlainText),
        benefits: data.benefits.map(sanitizePlainText),
        features: (data.features ?? []).map((f, i) => ({
          id: f.id || `feat-${crypto.randomUUID()}-${i}`,
          title: sanitizePlainText(f.title),
          description: sanitizePlainText(f.description),
          isAvailable: f.isAvailable ?? false,
        })),
        faqs: (data.faqs ?? []).map((q, i) => ({
          id: q.id || `faq-${crypto.randomUUID()}-${i}`,
          question: sanitizePlainText(q.question),
          answer: sanitizePlainText(q.answer),
        })),
        releases: (data.releases ?? []).map((r) => ({
          id: r.id || `rel-${crypto.randomUUID()}`,
          version: sanitizePlainText(r.version),
          title: sanitizePlainText(r.title),
          notes: sanitizePlainText(r.notes),
          releasedAt: r.releasedAt || now,
        })),
        downloads: (data.downloads ?? []).map((d) => ({
          id: d.id || `dl-${crypto.randomUUID()}`,
          platform: d.platform as ProductPlatformSlug,
          label: sanitizePlainText(d.label),
          url: d.url,
          version: d.version,
          checksum: d.checksum,
        })),
        screenshots: data.screenshots ?? [],
        promoVideoUrl: promoCheck.normalized,
        relatedSlugs: data.relatedSlugs ?? [],
        statusHistory: [
          {
            id: `hist-${crypto.randomUUID()}`,
            fromStatus: data.lifecycleStatus as Product['lifecycleStatus'],
            toStatus: data.lifecycleStatus as Product['lifecycleStatus'],
            changedBy: req.adminUser!.email,
            note: 'Initial product creation',
            changedAt: now,
          },
        ],
        seoTitle: sanitizePlainText(data.seoTitle || `${data.name} — About Zunify`),
        seoDescription: sanitizePlainText(data.seoDescription || data.shortDescription),
        createdAt: now,
        updatedAt: now,
      };

      await upsertProductDb(newProduct);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'PRODUCT_CREATED',
        resourceType: 'product',
        resourceId: newProduct.id,
        summary: `Created product "${newProduct.name}" (${newProduct.lifecycleStatus}).`,
      });

      res.status(201).json({ ok: true, product: newProduct });
    })
  );

  const handleUpdateProduct = asyncHandler(async (req: AuthedRequest, res) => {
    const store = await loadStoreSnapshot();
    const existing = store.products.find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const parsed = productMutationSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product update.' });
      return;
    }

    const data = parsed.data;
    const officialCheck =
      data.officialUrl !== undefined
        ? validatePublicHttpUrl(data.officialUrl)
        : { valid: true, normalized: existing.officialUrl };
    if (!officialCheck.valid) {
      res.status(400).json({ error: officialCheck.error || 'Invalid official URL.' });
      return;
    }

    const promoCheck =
      data.promoVideoUrl !== undefined
        ? validatePublicHttpUrl(data.promoVideoUrl)
        : { valid: true, normalized: existing.promoVideoUrl };
    if (!promoCheck.valid) {
      res.status(400).json({ error: promoCheck.error || 'Invalid promo video URL.' });
      return;
    }

    const nextLifecycle = (data.lifecycleStatus ?? existing.lifecycleStatus) as Product['lifecycleStatus'];
    const transition = validateLifecycleTransition(existing, nextLifecycle, officialCheck.normalized);
    if (!transition.allowed) {
      res.status(400).json({ error: transition.reason });
      return;
    }

    if (data.slug) {
      const nextSlug = normalizeSlug(data.slug);
      if (store.products.some((p) => p.slug === nextSlug && p.id !== existing.id)) {
        res.status(409).json({ error: `Slug "${nextSlug}" is already in use.` });
        return;
      }
    }

    const now = new Date().toISOString();
    const statusHistory = [...existing.statusHistory];
    if (nextLifecycle !== existing.lifecycleStatus) {
      statusHistory.unshift({
        id: `hist-${crypto.randomUUID()}`,
        fromStatus: existing.lifecycleStatus,
        toStatus: nextLifecycle,
        changedBy: req.adminUser!.email,
        note: sanitizePlainText(
          data.statusChangeNote || data.statusNote || `Lifecycle changed to ${nextLifecycle}`
        ),
        changedAt: now,
      });
    }

    const updated: Product = {
      ...existing,
      slug: data.slug ? normalizeSlug(data.slug) : existing.slug,
      name: data.name ? sanitizePlainText(data.name) : existing.name,
      tagline: data.tagline ? sanitizePlainText(data.tagline) : existing.tagline,
      shortDescription: data.shortDescription
        ? sanitizePlainText(data.shortDescription)
        : existing.shortDescription,
      overview: data.overview ? sanitizePlainText(data.overview) : existing.overview,
      categorySlug: data.categorySlug ?? existing.categorySlug,
      lifecycleStatus: nextLifecycle,
      publishingStatus: (data.publishingStatus ?? existing.publishingStatus) as Product['publishingStatus'],
      platforms: (data.platforms as ProductPlatformSlug[] | undefined) ?? existing.platforms,
      featured: data.featured ?? existing.featured,
      showInLauncher: data.showInLauncher ?? existing.showInLauncher,
      launcherOrder: data.launcherOrder ?? existing.launcherOrder,
      displayOrder: data.displayOrder ?? existing.displayOrder,
      accentColor: data.accentColor ?? existing.accentColor,
      secondaryColor: data.secondaryColor ?? existing.secondaryColor,
      iconKey: data.iconKey ?? existing.iconKey,
      officialUrl: officialCheck.normalized,
      expectedLaunchDate:
        data.expectedLaunchDate !== undefined ? data.expectedLaunchDate : existing.expectedLaunchDate,
      launchDateConfirmed: data.launchDateConfirmed ?? existing.launchDateConfirmed,
      systemRequirements: data.systemRequirements
        ? sanitizePlainText(data.systemRequirements)
        : existing.systemRequirements,
      intendedAudience: data.intendedAudience
        ? data.intendedAudience.map(sanitizePlainText)
        : existing.intendedAudience,
      benefits: data.benefits ? data.benefits.map(sanitizePlainText) : existing.benefits,
      features: data.features
        ? data.features.map((f, i) => ({
            id: f.id || `feat-${crypto.randomUUID()}-${i}`,
            title: sanitizePlainText(f.title),
            description: sanitizePlainText(f.description),
            isAvailable: f.isAvailable ?? false,
          }))
        : existing.features,
      faqs: data.faqs
        ? data.faqs.map((q, i) => ({
            id: q.id || `faq-${crypto.randomUUID()}-${i}`,
            question: sanitizePlainText(q.question),
            answer: sanitizePlainText(q.answer),
          }))
        : existing.faqs,
      releases: data.releases
        ? data.releases.map((r) => ({
            id: r.id || `rel-${crypto.randomUUID()}`,
            version: sanitizePlainText(r.version),
            title: sanitizePlainText(r.title),
            notes: sanitizePlainText(r.notes),
            releasedAt: r.releasedAt || now,
          }))
        : existing.releases,
      downloads: data.downloads
        ? data.downloads.map((d) => ({
            id: d.id || `dl-${crypto.randomUUID()}`,
            platform: d.platform as ProductPlatformSlug,
            label: sanitizePlainText(d.label),
            url: d.url,
            version: d.version,
            checksum: d.checksum,
          }))
        : existing.downloads,
      screenshots: data.screenshots ?? existing.screenshots,
      promoVideoUrl: promoCheck.normalized,
      relatedSlugs: data.relatedSlugs ?? existing.relatedSlugs,
      statusHistory,
      seoTitle: data.seoTitle ? sanitizePlainText(data.seoTitle) : existing.seoTitle,
      seoDescription: data.seoDescription
        ? sanitizePlainText(data.seoDescription)
        : existing.seoDescription,
      updatedAt: now,
    };

    await upsertProductDb(updated);
    await recordAuditLogDb({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'PRODUCT_UPDATED',
      resourceType: 'product',
      resourceId: updated.id,
      summary: `Updated product "${updated.name}" (${updated.lifecycleStatus} / ${updated.publishingStatus}).`,
    });

    res.json({ ok: true, product: updated });
  });

  app.put('/api/admin/products/:id', requireAdmin('products:write'), handleUpdateProduct);
  app.patch('/api/admin/products/:id', requireAdmin('products:write'), handleUpdateProduct);

  app.delete(
    '/api/admin/products/:id',
    requireAdmin('products:delete'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.products.find((p) => p.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      await deleteProductDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'PRODUCT_DELETED',
        resourceType: 'product',
        resourceId: target.id,
        summary: `Deleted product "${target.name}" (${target.slug}).`,
      });

      res.json({ ok: true });
    })
  );

  // --- Categories CRUD ---

  app.post(
    '/api/admin/categories',
    requireAdmin('products:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = z
        .object({
          name: z.string().trim().min(2).max(120),
          shortName: z.string().trim().min(2).max(60),
          slug: z.string().trim().min(2).max(80).optional(),
          description: z.string().trim().min(10).max(500),
          accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#1A73E8'),
          displayOrder: z.number().int().min(0).max(100).optional(),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category.' });
        return;
      }

      const store = await loadStoreSnapshot();
      const slug = normalizeSlug(parsed.data.slug || parsed.data.name);
      if (store.categories.some((c) => c.slug === slug)) {
        res.status(409).json({ error: `Category "${slug}" already exists.` });
        return;
      }

      const cat: ProductCategory = {
        id: `cat-${crypto.randomUUID()}`,
        slug,
        name: sanitizePlainText(parsed.data.name),
        shortName: sanitizePlainText(parsed.data.shortName),
        description: sanitizePlainText(parsed.data.description),
        accentColor: parsed.data.accentColor,
        displayOrder: parsed.data.displayOrder ?? store.categories.length + 1,
      };
      await upsertCategoryDb(cat);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'CATEGORY_CREATED',
        resourceType: 'category',
        resourceId: cat.id,
        summary: `Created category "${cat.name}".`,
      });
      res.status(201).json({ ok: true, category: cat });
    })
  );

  app.put(
    '/api/admin/categories/:id',
    requireAdmin('products:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const existing = store.categories.find((c) => c.id === req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      const updated: ProductCategory = {
        ...existing,
        name: req.body.name ? sanitizePlainText(String(req.body.name)) : existing.name,
        shortName: req.body.shortName ? sanitizePlainText(String(req.body.shortName)) : existing.shortName,
        description: req.body.description
          ? sanitizePlainText(String(req.body.description))
          : existing.description,
        accentColor:
          typeof req.body.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(req.body.accentColor)
            ? req.body.accentColor
            : existing.accentColor,
        displayOrder:
          typeof req.body.displayOrder === 'number' ? req.body.displayOrder : existing.displayOrder,
      };
      await upsertCategoryDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'CATEGORY_UPDATED',
        resourceType: 'category',
        resourceId: updated.id,
        summary: `Updated category "${updated.name}".`,
      });
      res.json({ ok: true, category: updated });
    })
  );

  app.delete(
    '/api/admin/categories/:id',
    requireAdmin('products:delete'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.categories.find((c) => c.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      const inUse = store.products.some((p) => p.categorySlug === target.slug);
      if (inUse) {
        res.status(409).json({ error: 'Cannot delete a category that still contains products.' });
        return;
      }
      await deleteCategoryDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'CATEGORY_DELETED',
        resourceType: 'category',
        resourceId: target.id,
        summary: `Deleted category "${target.name}".`,
      });
      res.json({ ok: true });
    })
  );

  // --- Website Settings, Homepage, Navigation, Footer ---

  app.put(
    '/api/admin/settings',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const s = req.body ?? {};
      const nextSettings = {
        ...store.settings,
        siteName: s.siteName ? sanitizePlainText(String(s.siteName)) : store.settings.siteName,
        companyName: s.companyName ? sanitizePlainText(String(s.companyName)) : store.settings.companyName,
        productionDomain:
          s.productionDomain && validatePublicHttpUrl(String(s.productionDomain)).valid
            ? String(s.productionDomain).trim()
            : store.settings.productionDomain,
        officialEmail: s.officialEmail ? sanitizePlainText(String(s.officialEmail)) : store.settings.officialEmail,
        primaryTagline: s.primaryTagline
          ? sanitizePlainText(String(s.primaryTagline))
          : store.settings.primaryTagline,
        secondaryTagline: s.secondaryTagline
          ? sanitizePlainText(String(s.secondaryTagline))
          : store.settings.secondaryTagline,
        heroHeadline: s.heroHeadline ? sanitizePlainText(String(s.heroHeadline)) : store.settings.heroHeadline,
        heroDescription: s.heroDescription
          ? sanitizePlainText(String(s.heroDescription))
          : store.settings.heroDescription,
        footerCredit: s.footerCredit ? sanitizePlainText(String(s.footerCredit)) : store.settings.footerCredit,
        logoUrl: s.logoUrl ? String(s.logoUrl).trim() : store.settings.logoUrl,
        robotsPolicy: typeof s.robotsPolicy === 'string' ? s.robotsPolicy : store.settings.robotsPolicy,
        googleSiteVerification:
          typeof s.googleSiteVerification === 'string'
            ? sanitizePlainText(s.googleSiteVerification)
            : store.settings.googleSiteVerification,
        defaultSeoTitle: s.defaultSeoTitle
          ? sanitizePlainText(String(s.defaultSeoTitle))
          : store.settings.defaultSeoTitle,
        defaultSeoDescription: s.defaultSeoDescription
          ? sanitizePlainText(String(s.defaultSeoDescription))
          : store.settings.defaultSeoDescription,
        socialLinks: Array.isArray(s.socialLinks)
          ? s.socialLinks
              .filter(
                (item: { platform?: string; url?: string }) =>
                  item?.platform && item?.url && validatePublicHttpUrl(String(item.url)).valid
              )
              .map((item: { platform: string; url: string }) => ({
                platform: sanitizePlainText(String(item.platform)),
                url: String(item.url).trim(),
              }))
          : store.settings.socialLinks,
      };

      await saveSettingsDb(nextSettings);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'SETTINGS_UPDATED',
        resourceType: 'settings',
        resourceId: 'site_settings',
        summary: 'Updated site-wide settings, branding, and SEO defaults.',
      });
      res.json({ ok: true, settings: nextSettings });
    })
  );

  const handleUpdateHomepage = asyncHandler(async (req: AuthedRequest, res) => {
    if (!Array.isArray(req.body?.sections)) {
      res.status(400).json({ error: 'Invalid homepage sections payload.' });
      return;
    }
    const nextSections = req.body.sections.map(
      (
        s: { id?: string; key?: string; title?: string; subtitle?: string; enabled?: boolean; displayOrder?: number },
        idx: number
      ) => ({
        id: String(s.id || `sec-${idx + 1}`),
        key: String(s.key || `section_${idx + 1}`),
        title: sanitizePlainText(String(s.title || 'Section')),
        subtitle: sanitizePlainText(String(s.subtitle || '')),
        enabled: Boolean(s.enabled),
        displayOrder: typeof s.displayOrder === 'number' ? s.displayOrder : idx + 1,
      })
    );
    await replaceHomepageSectionsDb(nextSections);
    await recordAuditLogDb({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'HOMEPAGE_UPDATED',
      resourceType: 'homepage',
      resourceId: 'sections',
      summary: 'Updated homepage section visibility and ordering.',
    });
    res.json({ ok: true, homepageSections: nextSections });
  });

  app.put('/api/admin/homepage', requireAdmin('website:write'), handleUpdateHomepage);
  app.put('/api/admin/homepage-sections', requireAdmin('website:write'), handleUpdateHomepage);

  app.put(
    '/api/admin/navigation',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      if (!Array.isArray(req.body?.items)) {
        res.status(400).json({ error: 'Invalid navigation payload.' });
        return;
      }
      const nextNav = req.body.items.map(
        (
          item: {
            id?: string;
            label?: string;
            href?: string;
            group?: string;
            description?: string;
            displayOrder?: number;
            enabled?: boolean;
          },
          idx: number
        ) => ({
          id: String(item.id || `nav-${idx + 1}`),
          label: sanitizePlainText(String(item.label || 'Link')),
          href: String(item.href || '/'),
          group: (item.group as 'main' | 'about' | 'products' | 'innovation' | 'commitments') || 'main',
          description: item.description ? sanitizePlainText(String(item.description)) : undefined,
          displayOrder: typeof item.displayOrder === 'number' ? item.displayOrder : idx + 1,
          enabled: Boolean(item.enabled),
        })
      );
      await replaceNavigationItemsDb(nextNav);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'NAVIGATION_UPDATED',
        resourceType: 'navigation',
        resourceId: 'header',
        summary: 'Updated global header navigation links.',
      });
      res.json({ ok: true, navigationItems: nextNav });
    })
  );

  app.put(
    '/api/admin/footer',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      if (!Array.isArray(req.body?.columns)) {
        res.status(400).json({ error: 'Invalid footer payload.' });
        return;
      }
      const nextColumns = req.body.columns.map(
        (
          col: { id?: string; title?: string; displayOrder?: number; links?: { label: string; href: string }[] },
          idx: number
        ) => ({
          id: String(col.id || `foot-${idx + 1}`),
          title: sanitizePlainText(String(col.title || 'Column')),
          displayOrder: typeof col.displayOrder === 'number' ? col.displayOrder : idx + 1,
          links: Array.isArray(col.links)
            ? col.links.map((l) => ({
                label: sanitizePlainText(String(l.label || '')),
                href: String(l.href || '/'),
              }))
            : [],
        })
      );
      await replaceFooterColumnsDb(nextColumns);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'FOOTER_UPDATED',
        resourceType: 'footer',
        resourceId: 'columns',
        summary: 'Updated global footer columns and links.',
      });
      res.json({ ok: true, footerColumns: nextColumns });
    })
  );

  // --- Pages, Leadership, Commitments ---

  app.put(
    '/api/admin/pages/:id',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const page = store.pages.find((p) => p.id === req.params.id);
      if (!page) {
        res.status(404).json({ error: 'Page not found.' });
        return;
      }
      const updated = {
        ...page,
        title: req.body.title ? sanitizePlainText(String(req.body.title)) : page.title,
        subtitle: req.body.subtitle ? sanitizePlainText(String(req.body.subtitle)) : page.subtitle,
        contentParagraphs: Array.isArray(req.body.contentParagraphs)
          ? req.body.contentParagraphs.map((p: string) => sanitizePlainText(String(p)))
          : page.contentParagraphs,
        requiresOwnerReview:
          typeof req.body.requiresOwnerReview === 'boolean'
            ? req.body.requiresOwnerReview
            : page.requiresOwnerReview,
        seoTitle: req.body.seoTitle ? sanitizePlainText(String(req.body.seoTitle)) : page.seoTitle,
        seoDescription: req.body.seoDescription
          ? sanitizePlainText(String(req.body.seoDescription))
          : page.seoDescription,
        updatedAt: new Date().toISOString(),
      };
      await upsertPageDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'PAGE_UPDATED',
        resourceType: 'page',
        resourceId: updated.id,
        summary: `Updated corporate page "${updated.title}".`,
      });
      res.json({ ok: true, page: updated });
    })
  );

  app.put(
    '/api/admin/leadership',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      if (!Array.isArray(req.body?.profiles)) {
        res.status(400).json({ error: 'Invalid leadership profiles payload.' });
        return;
      }
      const saved: LeadershipProfile[] = [];
      for (let idx = 0; idx < req.body.profiles.length; idx++) {
        const raw = req.body.profiles[idx];
        const profile: LeadershipProfile = {
          id: String(raw.id || `lead-${crypto.randomUUID()}`),
          name: sanitizePlainText(String(raw.name || '')),
          officialTitle: sanitizePlainText(String(raw.officialTitle || '')),
          biography: sanitizePlainText(String(raw.biography || '')),
          responsibilities: Array.isArray(raw.responsibilities)
            ? raw.responsibilities.map((r: string) => sanitizePlainText(String(r)))
            : [],
          photoUrl: raw.photoUrl ? String(raw.photoUrl).trim() : null,
          socialLinks: Array.isArray(raw.socialLinks) ? raw.socialLinks : [],
          displayOrder: typeof raw.displayOrder === 'number' ? raw.displayOrder : idx + 1,
          isPublished: raw.isPublished !== false,
        };
        if (!profile.name) continue;
        await upsertLeadershipDb(profile);
        saved.push(profile);
      }
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'LEADERSHIP_UPDATED',
        resourceType: 'leadership',
        resourceId: 'profiles',
        summary: `Saved ${saved.length} leadership profiles.`,
      });
      res.json({ ok: true, profiles: saved });
    })
  );

  app.post(
    '/api/admin/leadership',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const profile: LeadershipProfile = {
        id: `lead-${crypto.randomUUID()}`,
        name: sanitizePlainText(String(req.body.name || '')),
        officialTitle: sanitizePlainText(String(req.body.officialTitle || '')),
        biography: sanitizePlainText(String(req.body.biography || '')),
        responsibilities: Array.isArray(req.body.responsibilities)
          ? req.body.responsibilities.map((r: string) => sanitizePlainText(String(r)))
          : [],
        photoUrl: req.body.photoUrl ? String(req.body.photoUrl).trim() : null,
        socialLinks: Array.isArray(req.body.socialLinks) ? req.body.socialLinks : [],
        displayOrder:
          typeof req.body.displayOrder === 'number' ? req.body.displayOrder : store.leadership.length + 1,
        isPublished: req.body.isPublished !== false,
      };
      if (!profile.name) {
        res.status(400).json({ error: 'Leader name is required.' });
        return;
      }
      await upsertLeadershipDb(profile);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'LEADERSHIP_CREATED',
        resourceType: 'leadership',
        resourceId: profile.id,
        summary: `Added leadership profile for ${profile.name}.`,
      });
      res.status(201).json({ ok: true, profile });
    })
  );

  app.put(
    '/api/admin/leadership/:id',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const existing = store.leadership.find((l) => l.id === req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Leadership profile not found.' });
        return;
      }
      const updated: LeadershipProfile = {
        ...existing,
        name: req.body.name ? sanitizePlainText(String(req.body.name)) : existing.name,
        officialTitle:
          req.body.officialTitle !== undefined
            ? sanitizePlainText(String(req.body.officialTitle))
            : existing.officialTitle,
        biography:
          req.body.biography !== undefined
            ? sanitizePlainText(String(req.body.biography))
            : existing.biography,
        responsibilities: Array.isArray(req.body.responsibilities)
          ? req.body.responsibilities.map((r: string) => sanitizePlainText(String(r)))
          : existing.responsibilities,
        photoUrl: req.body.photoUrl !== undefined ? req.body.photoUrl : existing.photoUrl,
        isPublished: typeof req.body.isPublished === 'boolean' ? req.body.isPublished : existing.isPublished,
      };
      await upsertLeadershipDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'LEADERSHIP_UPDATED',
        resourceType: 'leadership',
        resourceId: updated.id,
        summary: `Updated leadership profile for ${updated.name}.`,
      });
      res.json({ ok: true, profile: updated });
    })
  );

  app.delete(
    '/api/admin/leadership/:id',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.leadership.find((l) => l.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Leadership profile not found.' });
        return;
      }
      await deleteLeadershipDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'LEADERSHIP_DELETED',
        resourceType: 'leadership',
        resourceId: target.id,
        summary: `Removed leadership profile for ${target.name}.`,
      });
      res.json({ ok: true });
    })
  );

  app.put(
    '/api/admin/commitments/:id',
    requireAdmin('website:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const item = store.commitments.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Commitment item not found.' });
        return;
      }
      const updated = {
        ...item,
        title: req.body.title ? sanitizePlainText(String(req.body.title)) : item.title,
        shortDescription: req.body.shortDescription
          ? sanitizePlainText(String(req.body.shortDescription))
          : item.shortDescription,
        bodyParagraphs: Array.isArray(req.body.bodyParagraphs)
          ? req.body.bodyParagraphs.map((p: string) => sanitizePlainText(String(p)))
          : item.bodyParagraphs,
      };
      await upsertCommitmentDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'COMMITMENT_UPDATED',
        resourceType: 'commitment',
        resourceId: updated.id,
        summary: `Updated commitment page "${updated.title}".`,
      });
      res.json({ ok: true, commitment: updated });
    })
  );

  // --- Innovation & Roadmap CRUD ---

  app.post(
    '/api/admin/innovation',
    requireAdmin('innovation:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const title = sanitizePlainText(String(req.body.title || ''));
      if (!title) {
        res.status(400).json({ error: 'Title is required.' });
        return;
      }
      const item: InnovationItem = {
        id: `inn-${crypto.randomUUID()}`,
        slug: normalizeSlug(req.body.slug || title),
        section: req.body.section === 'research' || req.body.section === 'experiments' ? req.body.section : 'labs',
        title,
        summary: sanitizePlainText(String(req.body.summary || '')),
        details: sanitizePlainText(String(req.body.details || '')),
        stage: req.body.stage || 'Exploring',
        publishingStatus: req.body.publishingStatus || 'Published',
        relatedProductSlugs: Array.isArray(req.body.relatedProductSlugs) ? req.body.relatedProductSlugs : [],
        updatedAt: new Date().toISOString(),
      };
      await upsertInnovationDb(item);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'INNOVATION_CREATED',
        resourceType: 'innovation',
        resourceId: item.id,
        summary: `Created innovation project "${item.title}".`,
      });
      res.status(201).json({ ok: true, item });
    })
  );

  app.put(
    '/api/admin/innovation/:id',
    requireAdmin('innovation:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const item = store.innovation.find((i) => i.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Innovation item not found.' });
        return;
      }
      const updated: InnovationItem = {
        ...item,
        title: req.body.title ? sanitizePlainText(String(req.body.title)) : item.title,
        summary: req.body.summary ? sanitizePlainText(String(req.body.summary)) : item.summary,
        details: req.body.details ? sanitizePlainText(String(req.body.details)) : item.details,
        stage: req.body.stage || item.stage,
        publishingStatus: req.body.publishingStatus || item.publishingStatus,
        updatedAt: new Date().toISOString(),
      };
      await upsertInnovationDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'INNOVATION_UPDATED',
        resourceType: 'innovation',
        resourceId: updated.id,
        summary: `Updated innovation project "${updated.title}".`,
      });
      res.json({ ok: true, item: updated });
    })
  );

  app.delete(
    '/api/admin/innovation/:id',
    requireAdmin('innovation:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.innovation.find((i) => i.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Innovation item not found.' });
        return;
      }
      await deleteInnovationDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'INNOVATION_DELETED',
        resourceType: 'innovation',
        resourceId: target.id,
        summary: `Deleted innovation project "${target.title}".`,
      });
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/admin/roadmap',
    requireAdmin('innovation:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const item: RoadmapItem = {
        id: `rm-${crypto.randomUUID()}`,
        title: sanitizePlainText(String(req.body.title || '')),
        description: sanitizePlainText(String(req.body.description || '')),
        categorySlug: String(req.body.categorySlug || 'pdf-documents'),
        stage: req.body.stage || 'Planned',
        quarterLabel: sanitizePlainText(String(req.body.quarterLabel || 'Upcoming')),
        productSlug: req.body.productSlug ? String(req.body.productSlug) : null,
        publishingStatus: req.body.publishingStatus || 'Published',
        displayOrder: store.roadmap.length + 1,
      };
      if (!item.title) {
        res.status(400).json({ error: 'Roadmap title is required.' });
        return;
      }
      await upsertRoadmapDb(item);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'ROADMAP_CREATED',
        resourceType: 'roadmap',
        resourceId: item.id,
        summary: `Added roadmap item "${item.title}".`,
      });
      res.status(201).json({ ok: true, item });
    })
  );

  app.put(
    '/api/admin/roadmap/:id',
    requireAdmin('innovation:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const item = store.roadmap.find((r) => r.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Roadmap item not found.' });
        return;
      }
      const updated: RoadmapItem = {
        ...item,
        title: req.body.title ? sanitizePlainText(String(req.body.title)) : item.title,
        description: req.body.description ? sanitizePlainText(String(req.body.description)) : item.description,
        stage: req.body.stage || item.stage,
        quarterLabel: req.body.quarterLabel ? sanitizePlainText(String(req.body.quarterLabel)) : item.quarterLabel,
        publishingStatus: req.body.publishingStatus || item.publishingStatus,
      };
      await upsertRoadmapDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'ROADMAP_UPDATED',
        resourceType: 'roadmap',
        resourceId: updated.id,
        summary: `Updated roadmap item "${updated.title}".`,
      });
      res.json({ ok: true, item: updated });
    })
  );

  app.delete(
    '/api/admin/roadmap/:id',
    requireAdmin('innovation:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.roadmap.find((r) => r.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Roadmap item not found.' });
        return;
      }
      await deleteRoadmapDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'ROADMAP_DELETED',
        resourceType: 'roadmap',
        resourceId: target.id,
        summary: `Deleted roadmap item "${target.title}".`,
      });
      res.json({ ok: true });
    })
  );

  // --- Newsroom Articles CRUD ---

  app.post(
    '/api/admin/articles',
    requireAdmin('news:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = articleMutationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article payload.' });
        return;
      }

      const store = await loadStoreSnapshot();
      const data = parsed.data;
      const slug = normalizeSlug(data.slug || data.title);
      if (store.articles.some((a) => a.slug === slug)) {
        res.status(409).json({ error: `Article slug "${slug}" already exists.` });
        return;
      }

      const now = new Date().toISOString();
      const article: Article = {
        id: `art-${crypto.randomUUID()}`,
        slug,
        title: sanitizePlainText(data.title),
        excerpt: sanitizePlainText(data.excerpt),
        contentHtml: sanitizeRichHtml(data.contentHtml),
        featuredImage: data.featuredImage,
        authorName: sanitizePlainText(data.authorName),
        authorRole: sanitizePlainText(data.authorRole),
        categorySlug: normalizeSlug(data.categorySlug),
        categoryName: sanitizePlainText(data.categoryName),
        tags: data.tags.map(sanitizePlainText),
        readingTimeMinutes: data.readingTimeMinutes,
        publishingStatus: data.publishingStatus as Article['publishingStatus'],
        isPressRelease: data.isPressRelease,
        relatedProductSlugs: data.relatedProductSlugs,
        seoTitle: sanitizePlainText(data.seoTitle || `${data.title} — About Zunify News`),
        seoDescription: sanitizePlainText(data.seoDescription || data.excerpt),
        publishedAt: data.publishingStatus === 'Published' ? data.publishedAt || now : data.publishedAt || null,
        updatedAt: now,
      };
      await upsertArticleDb(article);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'ARTICLE_CREATED',
        resourceType: 'article',
        resourceId: article.id,
        summary: `Created news article "${article.title}" (${article.publishingStatus}).`,
      });
      res.status(201).json({ ok: true, article });
    })
  );

  const handleUpdateArticle = asyncHandler(async (req: AuthedRequest, res) => {
    const store = await loadStoreSnapshot();
    const existing = store.articles.find((a) => a.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const parsed = articleMutationSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article update.' });
      return;
    }
    const data = parsed.data;
    const now = new Date().toISOString();
    const nextStatus = (data.publishingStatus ?? existing.publishingStatus) as Article['publishingStatus'];
    const updated: Article = {
      ...existing,
      slug: data.slug ? normalizeSlug(data.slug) : existing.slug,
      title: data.title ? sanitizePlainText(data.title) : existing.title,
      excerpt: data.excerpt ? sanitizePlainText(data.excerpt) : existing.excerpt,
      contentHtml: data.contentHtml ? sanitizeRichHtml(data.contentHtml) : existing.contentHtml,
      featuredImage: data.featuredImage ?? existing.featuredImage,
      authorName: data.authorName ? sanitizePlainText(data.authorName) : existing.authorName,
      authorRole: data.authorRole ? sanitizePlainText(data.authorRole) : existing.authorRole,
      categorySlug: data.categorySlug ? normalizeSlug(data.categorySlug) : existing.categorySlug,
      categoryName: data.categoryName ? sanitizePlainText(data.categoryName) : existing.categoryName,
      tags: data.tags ? data.tags.map(sanitizePlainText) : existing.tags,
      readingTimeMinutes: data.readingTimeMinutes ?? existing.readingTimeMinutes,
      publishingStatus: nextStatus,
      isPressRelease: data.isPressRelease ?? existing.isPressRelease,
      relatedProductSlugs: data.relatedProductSlugs ?? existing.relatedProductSlugs,
      seoTitle: data.seoTitle ? sanitizePlainText(data.seoTitle) : existing.seoTitle,
      seoDescription: data.seoDescription ? sanitizePlainText(data.seoDescription) : existing.seoDescription,
      publishedAt:
        nextStatus === 'Published' && !existing.publishedAt ? now : data.publishedAt ?? existing.publishedAt,
      updatedAt: now,
    };
    await upsertArticleDb(updated);
    await recordAuditLogDb({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'ARTICLE_UPDATED',
      resourceType: 'article',
      resourceId: updated.id,
      summary: `Updated news article "${updated.title}" (${updated.publishingStatus}).`,
    });
    res.json({ ok: true, article: updated });
  });

  app.put('/api/admin/articles/:id', requireAdmin('news:write'), handleUpdateArticle);
  app.patch('/api/admin/articles/:id', requireAdmin('news:write'), handleUpdateArticle);

  app.delete(
    '/api/admin/articles/:id',
    requireAdmin('news:publish'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.articles.find((a) => a.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      await deleteArticleDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'ARTICLE_DELETED',
        resourceType: 'article',
        resourceId: target.id,
        summary: `Deleted news article "${target.title}".`,
      });
      res.json({ ok: true });
    })
  );

  // --- Media Library CRUD (Live Uploadthing v7 Cloud Storage — Zero Local Fallback) ---

  app.post(
    '/api/admin/media/upload',
    requireAdmin('media:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = z
        .object({
          filename: z.string().trim().min(1).max(200),
          mimeType: z.string().trim().min(1).max(120),
          base64Content: z.string().min(1),
          folder: z.string().trim().max(80).optional().default('general'),
          category: z.string().trim().max(80).optional().default('General'),
          altText: z.string().trim().max(300).optional().default(''),
          isPrivate: z.boolean().optional().default(false),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid upload payload.' });
        return;
      }

      const uploaded = await uploadFileToUploadthing({
        filename: parsed.data.filename,
        mimeType: parsed.data.mimeType,
        base64Content: parsed.data.base64Content,
        isPrivate: parsed.data.isPrivate,
        category: parsed.data.category,
      });

      if (!uploaded.ok) {
        res.status(uploaded.status).json({ error: uploaded.error });
        return;
      }

      const asset: MediaAsset = {
        id: `media-${crypto.randomUUID()}`,
        filename: uploaded.filename,
        url: uploaded.url,
        uploadthingKey: uploaded.fileKey,
        mimeType: parsed.data.mimeType,
        sizeBytes: uploaded.sizeBytes,
        folder: normalizeSlug(parsed.data.folder) || 'general',
        category: sanitizePlainText(parsed.data.category),
        altText: sanitizePlainText(parsed.data.altText || uploaded.filename),
        isPrivate: parsed.data.isPrivate,
        storageProvider: 'uploadthing',
        usedBy: [],
        uploadedBy: req.adminUser!.email,
        createdAt: new Date().toISOString(),
      };

      await upsertMediaAssetDb(asset);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'MEDIA_UPLOADED',
        resourceType: 'media',
        resourceId: asset.id,
        summary: `Uploaded "${asset.filename}" (${asset.category}) to Uploadthing [key: ${asset.uploadthingKey}].`,
      });
      res.status(201).json({ ok: true, asset });
    })
  );

  app.put(
    '/api/admin/media/:id/replace',
    requireAdmin('media:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const existing = await getMediaAssetByIdDb(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }
      const parsed = z
        .object({
          filename: z.string().trim().min(1).max(200),
          mimeType: z.string().trim().min(1).max(120),
          base64Content: z.string().min(1),
          altText: z.string().trim().max(300).optional(),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid replacement payload.' });
        return;
      }

      const uploaded = await uploadFileToUploadthing({
        filename: parsed.data.filename,
        mimeType: parsed.data.mimeType,
        base64Content: parsed.data.base64Content,
        isPrivate: existing.isPrivate,
        category: existing.category,
      });
      if (!uploaded.ok) {
        res.status(uploaded.status).json({ error: uploaded.error });
        return;
      }

      const oldKey = existing.uploadthingKey;
      const updated: MediaAsset = {
        ...existing,
        filename: uploaded.filename,
        url: uploaded.url,
        uploadthingKey: uploaded.fileKey,
        mimeType: parsed.data.mimeType,
        sizeBytes: uploaded.sizeBytes,
        altText: parsed.data.altText ? sanitizePlainText(parsed.data.altText) : existing.altText,
        storageProvider: 'uploadthing',
      };

      await upsertMediaAssetDb(updated);
      if (oldKey) {
        await deleteFileFromUploadthing(oldKey);
      }

      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'MEDIA_REPLACED',
        resourceType: 'media',
        resourceId: updated.id,
        summary: `Replaced media "${existing.filename}" with "${updated.filename}" on Uploadthing [key: ${updated.uploadthingKey}].`,
      });
      res.json({ ok: true, asset: updated });
    })
  );

  app.put(
    '/api/admin/media/:id',
    requireAdmin('media:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const existing = await getMediaAssetByIdDb(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }
      const updated: MediaAsset = {
        ...existing,
        altText: req.body.altText !== undefined ? sanitizePlainText(String(req.body.altText)) : existing.altText,
        category: req.body.category ? sanitizePlainText(String(req.body.category)) : existing.category,
        folder: req.body.folder ? normalizeSlug(String(req.body.folder)) : existing.folder,
      };
      await upsertMediaAssetDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'MEDIA_UPDATED',
        resourceType: 'media',
        resourceId: updated.id,
        summary: `Updated media metadata for "${updated.filename}".`,
      });
      res.json({ ok: true, asset: updated });
    })
  );

  app.delete(
    '/api/admin/media/:id',
    requireAdmin('media:delete'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const existing = await getMediaAssetByIdDb(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }
      if (existing.usedBy.length > 0 && req.query.force !== 'true') {
        res.status(409).json({
          error: `This asset is referenced by ${existing.usedBy.join(', ')}. Confirm deletion with force=true to remove it.`,
          usedBy: existing.usedBy,
        });
        return;
      }

      if (existing.uploadthingKey) {
        const remoteDelete = await deleteFileFromUploadthing(existing.uploadthingKey);
        if (!remoteDelete.ok) {
          res.status(502).json({
            error: remoteDelete.error || 'Failed to remove file from Uploadthing storage.',
          });
          return;
        }
      }

      await deleteMediaAssetDb(existing.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'MEDIA_DELETED',
        resourceType: 'media',
        resourceId: existing.id,
        summary: `Deleted media asset "${existing.filename}"${existing.uploadthingKey ? ` [key: ${existing.uploadthingKey}]` : ''}.`,
      });
      res.json({ ok: true });
    })
  );

  app.get(
    '/api/admin/media/private/:id',
    requireAdmin('audience:read'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const asset = await getMediaAssetByIdDb(req.params.id);
      if (!asset || !asset.isPrivate || !asset.uploadthingKey) {
        res.status(404).json({ error: 'Private media asset not found.' });
        return;
      }
      const signed = await generatePrivateAssetSignedUrl(asset.uploadthingKey);
      if (!signed.ok) {
        res.status(signed.status).json({ error: signed.error });
        return;
      }
      res.json({
        ok: true,
        id: asset.id,
        filename: asset.filename,
        signedUrl: signed.signedUrl,
        expiresInSeconds: 300,
      });
    })
  );

  // --- Audience, Contact, Careers & CSV Exports ---

  const handleUpdateMessage = asyncHandler(async (req: AuthedRequest, res) => {
    const store = await loadStoreSnapshot();
    const msg = store.contactMessages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Contact message not found.' });
      return;
    }
    const updated: ContactMessage = {
      ...msg,
      status: req.body.status || msg.status,
      internalNotes:
        req.body.internalNotes !== undefined
          ? sanitizePlainText(String(req.body.internalNotes))
          : msg.internalNotes,
    };
    await upsertContactMessageDb(updated);
    await recordAuditLogDb({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'CONTACT_UPDATED',
      resourceType: 'contact_message',
      resourceId: updated.id,
      summary: `Updated contact message from ${updated.email} to "${updated.status}".`,
    });
    res.json({ ok: true, message: updated });
  });

  app.put('/api/admin/messages/:id', requireAdmin('audience:write'), handleUpdateMessage);
  app.patch('/api/admin/messages/:id', requireAdmin('audience:write'), handleUpdateMessage);

  app.get(
    '/api/admin/exports/subscribers.csv',
    requireAdmin('audience:read'),
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const header = ['type', 'email', 'name_or_product', 'status', 'recorded_at'].join(',');
      const rows = [
        ...store.newsletterSubscribers.map((s) =>
          [csvCell('newsletter'), csvCell(s.email), csvCell(s.name), csvCell(s.status), csvCell(s.consentRecordedAt)].join(',')
        ),
        ...store.productSubscriptions.map((s) =>
          [
            csvCell(`product:${s.subscriptionType}`),
            csvCell(s.email),
            csvCell(s.productName),
            csvCell(s.status),
            csvCell(s.consentRecordedAt),
          ].join(',')
        ),
      ];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="about-zunify-subscribers.csv"');
      res.send([header, ...rows].join('\n'));
    })
  );

  const handleCreateJob = asyncHandler(async (req: AuthedRequest, res) => {
    const title = sanitizePlainText(String(req.body.title || ''));
    if (!title) {
      res.status(400).json({ error: 'Job title is required.' });
      return;
    }
    const job: JobListing = {
      id: `job-${crypto.randomUUID()}`,
      slug: normalizeSlug(req.body.slug || `${title}-${Date.now().toString(36)}`),
      title,
      category: sanitizePlainText(String(req.body.category || 'Engineering')),
      employmentType: req.body.employmentType || 'Full-time',
      location: sanitizePlainText(String(req.body.location || 'Remote')),
      isRemote: req.body.isRemote !== false,
      description: sanitizePlainText(String(req.body.description || '')),
      requirements: Array.isArray(req.body.requirements)
        ? req.body.requirements.map((r: string) => sanitizePlainText(String(r)))
        : [],
      publishingStatus: req.body.publishingStatus || 'Draft',
      createdAt: new Date().toISOString(),
    };
    await upsertJobListingDb(job);
    await recordAuditLogDb({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'JOB_CREATED',
      resourceType: 'job_listing',
      resourceId: job.id,
      summary: `Created career listing "${job.title}" (${job.publishingStatus}).`,
    });
    res.status(201).json({ ok: true, job });
  });

  app.post('/api/admin/jobs', requireAdmin('audience:write'), handleCreateJob);
  app.post('/api/admin/careers', requireAdmin('audience:write'), handleCreateJob);

  app.put(
    '/api/admin/jobs/:id',
    requireAdmin('audience:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const job = store.jobListings.find((j) => j.id === req.params.id);
      if (!job) {
        res.status(404).json({ error: 'Job listing not found.' });
        return;
      }
      const updated: JobListing = {
        ...job,
        title: req.body.title ? sanitizePlainText(String(req.body.title)) : job.title,
        category: req.body.category ? sanitizePlainText(String(req.body.category)) : job.category,
        employmentType: req.body.employmentType || job.employmentType,
        location: req.body.location ? sanitizePlainText(String(req.body.location)) : job.location,
        isRemote: typeof req.body.isRemote === 'boolean' ? req.body.isRemote : job.isRemote,
        description: req.body.description ? sanitizePlainText(String(req.body.description)) : job.description,
        publishingStatus: req.body.publishingStatus || job.publishingStatus,
      };
      await upsertJobListingDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'JOB_UPDATED',
        resourceType: 'job_listing',
        resourceId: updated.id,
        summary: `Updated job listing "${updated.title}".`,
      });
      res.json({ ok: true, job: updated });
    })
  );

  app.delete(
    '/api/admin/jobs/:id',
    requireAdmin('audience:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.jobListings.find((j) => j.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Job listing not found.' });
        return;
      }
      await deleteJobListingDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'JOB_DELETED',
        resourceType: 'job_listing',
        resourceId: target.id,
        summary: `Deleted job listing "${target.title}".`,
      });
      res.json({ ok: true });
    })
  );

  app.put(
    '/api/admin/applications/:id',
    requireAdmin('audience:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const appItem = store.jobApplications.find((a) => a.id === req.params.id);
      if (!appItem) {
        res.status(404).json({ error: 'Application not found.' });
        return;
      }
      const updated: JobApplication = {
        ...appItem,
        status: req.body.status || appItem.status,
      };
      await upsertJobApplicationDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'APPLICATION_UPDATED',
        resourceType: 'job_application',
        resourceId: updated.id,
        summary: `Updated application from ${updated.applicantEmail} to "${updated.status}".`,
      });
      res.json({ ok: true, application: updated });
    })
  );

  // --- Redirects CRUD ---

  app.post(
    '/api/admin/redirects',
    requireAdmin('seo:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const fromPath = String(req.body.fromPath || '').trim();
      const toPath = String(req.body.toPath || '').trim();
      if (!fromPath.startsWith('/') || (!toPath.startsWith('/') && !validatePublicHttpUrl(toPath).valid)) {
        res.status(400).json({ error: 'Provide a valid relative source path and destination path or public URL.' });
        return;
      }
      const rule: RedirectRule = {
        id: `redir-${crypto.randomUUID()}`,
        fromPath,
        toPath,
        statusCode: req.body.statusCode === 302 ? 302 : 301,
        enabled: req.body.enabled !== false,
      };
      await upsertRedirectDb(rule);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'REDIRECT_CREATED',
        resourceType: 'redirect',
        resourceId: rule.id,
        summary: `Added ${rule.statusCode} redirect ${rule.fromPath} -> ${rule.toPath}.`,
      });
      res.status(201).json({ ok: true, redirect: rule });
    })
  );

  app.delete(
    '/api/admin/redirects/:id',
    requireAdmin('seo:write'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const target = store.redirects.find((r) => r.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Redirect not found.' });
        return;
      }
      await deleteRedirectDb(target.id);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'REDIRECT_DELETED',
        resourceType: 'redirect',
        resourceId: target.id,
        summary: `Removed redirect from ${target.fromPath}.`,
      });
      res.json({ ok: true });
    })
  );

  // --- Team & RBAC User Management (Neon Auth identity binding — ZERO local passwords) ---

  app.post(
    '/api/admin/users',
    requireAdmin('users:manage'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const parsed = z
        .object({
          email: z.string().trim().email(),
          displayName: z.string().trim().min(2).max(120),
          role: z.enum(['Super Admin', 'Admin', 'Product Manager', 'Editor', 'Media Manager', 'Viewer']),
          neonAuthUserId: z.string().trim().max(128).nullable().optional(),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user invitation details.' });
        return;
      }

      const store = await loadStoreSnapshot();
      const normalized = parsed.data.email.toLowerCase();
      if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
        res.status(409).json({ error: 'An administrator profile with this email already exists.' });
        return;
      }

      const newUser = {
        id: `user-${crypto.randomUUID()}`,
        neonAuthUserId: parsed.data.neonAuthUserId?.trim() || null,
        email: normalized,
        displayName: sanitizePlainText(parsed.data.displayName),
        role: parsed.data.role as AdminRole,
        active: true,
        authProvider: 'neon-auth' as const,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };
      await upsertUserProfileDb(newUser);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'USER_AUTHORIZED',
        resourceType: 'user',
        resourceId: newUser.id,
        summary: `Pre-authorized Neon Auth administrator ${newUser.email} with role ${newUser.role}.`,
      });
      res.status(201).json({ ok: true, user: newUser });
    })
  );

  app.put(
    '/api/admin/users/:id',
    requireAdmin('users:manage'),
    asyncHandler(async (req: AuthedRequest, res) => {
      const store = await loadStoreSnapshot();
      const user = store.users.find((u) => u.id === req.params.id);
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      const nextRole = (req.body.role || user.role) as AdminRole;
      const nextActive = typeof req.body.active === 'boolean' ? req.body.active : user.active;
      if (user.id === req.adminUser!.id && (!nextActive || nextRole !== 'Super Admin')) {
        res.status(400).json({ error: 'You cannot deactivate or demote your own Super Admin account.' });
        return;
      }
      const updated = {
        ...user,
        role: nextRole,
        active: nextActive,
        displayName: req.body.displayName ? sanitizePlainText(String(req.body.displayName)) : user.displayName,
      };
      await upsertUserProfileDb(updated);
      await recordAuditLogDb({
        actorEmail: req.adminUser!.email,
        actorRole: req.adminUser!.role,
        action: 'USER_UPDATED',
        resourceType: 'user',
        resourceId: updated.id,
        summary: `Updated ${updated.email} -> role=${updated.role}, active=${updated.active}.`,
      });
      res.json({ ok: true, user: updated });
    })
  );

  // =========================================================================
  // DYNAMIC SEO ENDPOINTS (/sitemap.xml, /robots.txt, /feed.xml)
  // =========================================================================

  app.get(
    '/robots.txt',
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const body = generateRobotsTxt(getSiteUrl(), store.settings.robotsPolicy);
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      res.send(body);
    })
  );

  app.get(
    '/sitemap.xml',
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const xml = generateSitemapXml(getSiteUrl(), {
        products: store.products,
        categories: store.categories,
        articles: store.articles,
        commitments: store.commitments,
      });
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      res.send(xml);
    })
  );

  app.get(
    ['/feed.xml', '/rss.xml'],
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const xml = generateRssXml(getSiteUrl(), store.articles);
      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      res.send(xml);
    })
  );

  app.get(
    '/llms.txt',
    asyncHandler(async (_req, res) => {
      const store = await loadStoreSnapshot();
      const body = generateLlmsTxt(getSiteUrl(), store);
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      res.send(body);
    })
  );

  // API 404 fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler (cleanly surfaces 503 ServiceUnavailableError)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ServiceUnavailableError) {
      res.status(err.status).json({ error: err.message, code: 'SERVICE_UNAVAILABLE' });
      return;
    }
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    res.status(500).json({ error: isProductionRuntime() ? 'Internal server error.' : message });
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC DIST
  // =========================================================================

  const gsvToken = getGoogleSiteVerification();
  const injectSiteMeta = (html: string): string => {
    if (!gsvToken) return html;
    return html.replace(
      '</head>',
      `    <meta name="google-site-verification" content="${gsvToken.replace(/"/g, '&quot;')}" />\n  </head>`
    );
  };

  if (!isProductionRuntime()) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get(
      '*',
      asyncHandler(async (req, res) => {
        const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
        let store;
        try {
          store = await loadStoreSnapshot();
        } catch {
          store = createInitialSeedData();
        }
        const enrichedHtml = injectDynamicSeoHtml(
          indexHtml,
          req.path || '/',
          getSiteUrl(),
          store,
          gsvToken
        );
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
        res.send(enrichedHtml);
      })
    );
  }

  return app;
}

const isDirectEntry =
  typeof process.argv[1] === 'string' &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

// Vercel's Express runtime requires the Express application to be the module's
// default export. Top-level await ensures all routes and middleware are mounted
// before the function receives its first request.
const app = await createApp();
export default app;

// Local development still starts a regular HTTP listener when run via tsx.
if (isDirectEntry) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`About Zunify server listening on http://localhost:${PORT}`);
  });
}
