import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import { asc, desc, eq } from 'drizzle-orm';
import * as schema from '../db/schema.js';
import { createInitialSeedData, type FullStoreSnapshot } from '../shared/seedData.js';
import type {
  AdminRole,
  AdminUserProfile,
  Article,
  AuditLogEntry,
  CommitmentItem,
  ContactMessage,
  FooterColumnConfig,
  HomepageSectionConfig,
  InnovationItem,
  JobApplication,
  JobListing,
  LeadershipProfile,
  MediaAsset,
  NavItemConfig,
  NewsletterSubscriber,
  Product,
  ProductCategory,
  ProductPlatformSlug,
  ProductSubscription,
  RedirectRule,
  RoadmapItem,
  SiteSettings,
  StaticPage,
} from '../shared/types.js';
import { getDatabaseUrl, getGoogleSiteVerification, getSiteUrl, isProductionRuntime } from './env.js';

export class ServiceUnavailableError extends Error {
  public readonly status = 503;
  constructor(message: string) {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}

export type ZunifyDb = NeonHttpDatabase<typeof schema>;

let cachedDbUrl: string | null = null;
let cachedDb: ZunifyDb | null = null;
let previewReadOnlySnapshot: FullStoreSnapshot | null = null;

export function getDb(): ZunifyDb | null {
  const dbUrl = getDatabaseUrl();
  if (!dbUrl) return null;
  if (cachedDb && cachedDbUrl === dbUrl) {
    return cachedDb;
  }
  const sql = neon(dbUrl);
  cachedDb = drizzle(sql, { schema });
  cachedDbUrl = dbUrl;
  return cachedDb;
}

export function requireDb(operation = 'persist data'): ZunifyDb {
  const db = getDb();
  if (!db) {
    throw new ServiceUnavailableError(
      `Neon PostgreSQL (DATABASE_URL) is not configured. Cannot ${operation} without a live database connection.`
    );
  }
  return db;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

function getPreviewReadOnlyCatalog(): FullStoreSnapshot {
  if (!previewReadOnlySnapshot) {
    const seed = createInitialSeedData();
    seed.settings.productionDomain = getSiteUrl();
    const gsv = getGoogleSiteVerification();
    if (gsv) {
      seed.settings.googleSiteVerification = gsv;
    }
    previewReadOnlySnapshot = seed;
  }
  return previewReadOnlySnapshot;
}

function toIso(d: Date | string | null | undefined): string {
  if (!d) return new Date().toISOString();
  return d instanceof Date ? d.toISOString() : String(d);
}

/**
 * Loads the complete application snapshot directly from live Neon PostgreSQL
 * using parameterized Drizzle queries.
 * - In production (NODE_ENV=production or VERCEL), throws ServiceUnavailableError
 *   if DATABASE_URL is missing (never silently falls back to preview data).
 * - In non-production preview when DATABASE_URL is absent, returns the read-only
 *   initial seed catalog so the public corporate website can still be inspected.
 */
export async function loadStoreSnapshot(): Promise<FullStoreSnapshot> {
  const db = getDb();
  if (!db) {
    if (isProductionRuntime()) {
      throw new ServiceUnavailableError(
        'DATABASE_URL is required in production. Local preview fallbacks are disabled in production.'
      );
    }
    return getPreviewReadOnlyCatalog();
  }

  const [
    categoriesRows,
    platformsRows,
    productsRows,
    platformAssignmentsRows,
    featuresRows,
    faqsRows,
    releasesRows,
    downloadsRows,
    relationshipsRows,
    statusHistoryRows,
    settingsRows,
    homepageRows,
    navRows,
    footerRows,
    leadershipRows,
    commitmentsRows,
    innovationRows,
    roadmapRows,
    articlesRows,
    pagesRows,
    mediaRows,
    newsletterRows,
    productSubRows,
    contactRows,
    jobListingRows,
    jobAppRows,
    redirectRows,
    userRows,
    auditRows,
    flagRows,
  ] = await Promise.all([
    db.select().from(schema.productCategories).orderBy(asc(schema.productCategories.displayOrder)),
    db.select().from(schema.productPlatforms).orderBy(asc(schema.productPlatforms.displayOrder)),
    db.select().from(schema.products).orderBy(asc(schema.products.displayOrder)),
    db.select().from(schema.productPlatformAssignments),
    db.select().from(schema.productFeatures).orderBy(asc(schema.productFeatures.displayOrder)),
    db.select().from(schema.productFaqs).orderBy(asc(schema.productFaqs.displayOrder)),
    db.select().from(schema.productReleases).orderBy(desc(schema.productReleases.releasedAt)),
    db.select().from(schema.productDownloads),
    db.select().from(schema.productRelationships),
    db.select().from(schema.productStatusHistory).orderBy(desc(schema.productStatusHistory.changedAt)),
    db.select().from(schema.siteSettings),
    db.select().from(schema.homepageSections).orderBy(asc(schema.homepageSections.displayOrder)),
    db.select().from(schema.navigationItems).orderBy(asc(schema.navigationItems.displayOrder)),
    db.select().from(schema.footerSections).orderBy(asc(schema.footerSections.displayOrder)),
    db.select().from(schema.leadershipProfiles).orderBy(asc(schema.leadershipProfiles.displayOrder)),
    db.select().from(schema.companyCommitments).orderBy(asc(schema.companyCommitments.displayOrder)),
    db.select().from(schema.innovationProjects).orderBy(desc(schema.innovationProjects.updatedAt)),
    db.select().from(schema.roadmapItems).orderBy(asc(schema.roadmapItems.displayOrder)),
    db.select().from(schema.articles).orderBy(desc(schema.articles.publishedAt), desc(schema.articles.updatedAt)),
    db.select().from(schema.pages),
    db.select().from(schema.mediaAssets).orderBy(desc(schema.mediaAssets.createdAt)),
    db.select().from(schema.newsletterSubscribers).orderBy(desc(schema.newsletterSubscribers.consentRecordedAt)),
    db.select().from(schema.productSubscriptions).orderBy(desc(schema.productSubscriptions.consentRecordedAt)),
    db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)),
    db.select().from(schema.jobListings).orderBy(desc(schema.jobListings.createdAt)),
    db.select().from(schema.jobApplications).orderBy(desc(schema.jobApplications.createdAt)),
    db.select().from(schema.redirects),
    db.select().from(schema.userProfiles).orderBy(asc(schema.userProfiles.createdAt)),
    db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(500),
    db.select().from(schema.systemFlags),
  ]);

  const categorySlugById = new Map(categoriesRows.map((c) => [c.id, c.slug]));
  const platformSlugById = new Map(platformsRows.map((p) => [p.id, p.slug as ProductPlatformSlug]));
  const productSlugById = new Map(productsRows.map((p) => [p.id, p.slug]));
  const productNameById = new Map(productsRows.map((p) => [p.id, p.name]));
  const jobTitleById = new Map(jobListingRows.map((j) => [j.id, j.title]));

  const platformsByProduct = new Map<string, ProductPlatformSlug[]>();
  for (const row of platformAssignmentsRows) {
    const slug = platformSlugById.get(row.platformId);
    if (!slug) continue;
    const list = platformsByProduct.get(row.productId) ?? [];
    list.push(slug);
    platformsByProduct.set(row.productId, list);
  }

  const featuresByProduct = new Map<string, Product['features']>();
  for (const row of featuresRows) {
    const list = featuresByProduct.get(row.productId) ?? [];
    list.push({
      id: row.id,
      title: row.title,
      description: row.description,
      isAvailable: row.isAvailable,
    });
    featuresByProduct.set(row.productId, list);
  }

  const faqsByProduct = new Map<string, Product['faqs']>();
  for (const row of faqsRows) {
    const list = faqsByProduct.get(row.productId) ?? [];
    list.push({ id: row.id, question: row.question, answer: row.answer });
    faqsByProduct.set(row.productId, list);
  }

  const releasesByProduct = new Map<string, Product['releases']>();
  for (const row of releasesRows) {
    const list = releasesByProduct.get(row.productId) ?? [];
    list.push({
      id: row.id,
      version: row.version,
      title: row.title,
      notes: row.notes,
      releasedAt: toIso(row.releasedAt),
    });
    releasesByProduct.set(row.productId, list);
  }

  const downloadsByProduct = new Map<string, Product['downloads']>();
  for (const row of downloadsRows) {
    const list = downloadsByProduct.get(row.productId) ?? [];
    list.push({
      id: row.id,
      platform: row.platformSlug as ProductPlatformSlug,
      label: row.label,
      url: row.url,
      version: row.version ?? undefined,
      checksum: row.checksum ?? undefined,
    });
    downloadsByProduct.set(row.productId, list);
  }

  const relatedByProduct = new Map<string, string[]>();
  for (const row of relationshipsRows) {
    const slug = productSlugById.get(row.relatedProductId);
    if (!slug) continue;
    const list = relatedByProduct.get(row.productId) ?? [];
    list.push(slug);
    relatedByProduct.set(row.productId, list);
  }

  const historyByProduct = new Map<string, Product['statusHistory']>();
  for (const row of statusHistoryRows) {
    const list = historyByProduct.get(row.productId) ?? [];
    list.push({
      id: row.id,
      fromStatus: row.fromStatus,
      toStatus: row.toStatus,
      changedBy: row.changedBy,
      note: row.note,
      changedAt: toIso(row.changedAt),
    });
    historyByProduct.set(row.productId, list);
  }

  const defaultSettings = createInitialSeedData().settings;
  const storedSettings = (settingsRows.find((s) => s.id === 'default')?.payload ??
    defaultSettings) as SiteSettings;

  const settings: SiteSettings = {
    ...defaultSettings,
    ...storedSettings,
    productionDomain: storedSettings.productionDomain || getSiteUrl(),
    googleSiteVerification:
      storedSettings.googleSiteVerification || getGoogleSiteVerification(),
  };

  const products: Product[] = productsRows.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    shortDescription: p.shortDescription,
    overview: p.overview,
    categorySlug: categorySlugById.get(p.categoryId) ?? 'utility-everyday',
    lifecycleStatus: p.lifecycleStatus,
    publishingStatus: p.publishingStatus,
    platforms: platformsByProduct.get(p.id) ?? ['website'],
    featured: p.featured,
    showInLauncher: p.showInLauncher,
    launcherOrder: p.launcherOrder,
    displayOrder: p.displayOrder,
    accentColor: p.accentColor,
    secondaryColor: p.secondaryColor,
    iconKey: p.iconKey,
    officialUrl: p.officialUrl,
    expectedLaunchDate: p.expectedLaunchDate,
    launchDateConfirmed: p.launchDateConfirmed,
    systemRequirements: p.systemRequirements,
    intendedAudience: p.intendedAudience ?? [],
    benefits: p.benefits ?? [],
    features: featuresByProduct.get(p.id) ?? [],
    faqs: faqsByProduct.get(p.id) ?? [],
    releases: releasesByProduct.get(p.id) ?? [],
    downloads: downloadsByProduct.get(p.id) ?? [],
    screenshots: p.screenshots ?? [],
    promoVideoUrl: p.promoVideoUrl,
    relatedSlugs: relatedByProduct.get(p.id) ?? [],
    statusHistory: historyByProduct.get(p.id) ?? [],
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    createdAt: toIso(p.createdAt),
    updatedAt: toIso(p.updatedAt),
  }));

  const bootstrapFlag = flagRows.find((f) => f.key === 'super_admin_bootstrap_completed');
  const hasSuperAdmin = userRows.some((u) => u.role === 'Super Admin' && u.active);
  const adminBootstrapped = Boolean(
    (bootstrapFlag?.value as { completed?: boolean } | undefined)?.completed || hasSuperAdmin
  );

  return {
    version: 1,
    settings,
    categories: categoriesRows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      description: c.description,
      accentColor: c.accentColor,
      displayOrder: c.displayOrder,
    })),
    platforms: platformsRows.map((p) => ({
      id: p.id,
      slug: p.slug as ProductPlatformSlug,
      name: p.name,
      routePath: p.routePath,
      description: p.description,
      displayOrder: p.displayOrder,
    })),
    products,
    homepageSections: homepageRows.map((s) => ({
      id: s.id,
      key: s.key,
      title: s.title,
      subtitle: s.subtitle,
      enabled: s.enabled,
      displayOrder: s.displayOrder,
    })),
    navigationItems: navRows.map((n) => ({
      id: n.id,
      label: n.label,
      href: n.href,
      group: n.group as NavItemConfig['group'],
      description: n.description ?? undefined,
      displayOrder: n.displayOrder,
      enabled: n.enabled,
    })),
    footerColumns: footerRows.map((f) => ({
      id: f.id,
      title: f.title,
      displayOrder: f.displayOrder,
      links: f.links ?? [],
    })),
    leadership: leadershipRows.map((l) => ({
      id: l.id,
      name: l.name,
      officialTitle: l.officialTitle,
      biography: l.biography,
      responsibilities: l.responsibilities ?? [],
      photoUrl: l.photoUrl,
      socialLinks: l.socialLinks ?? [],
      displayOrder: l.displayOrder,
      isPublished: l.isPublished,
    })),
    commitments: commitmentsRows.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      shortDescription: c.shortDescription,
      bodyParagraphs: c.bodyParagraphs ?? [],
      principles: c.principles ?? [],
      displayOrder: c.displayOrder,
    })),
    innovation: innovationRows.map((i) => ({
      id: i.id,
      slug: i.slug,
      section: i.section as InnovationItem['section'],
      title: i.title,
      summary: i.summary,
      details: i.details,
      stage: i.stage as InnovationItem['stage'],
      publishingStatus: i.publishingStatus,
      relatedProductSlugs: i.relatedProductSlugs ?? [],
      updatedAt: toIso(i.updatedAt),
    })),
    roadmap: roadmapRows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      categorySlug: r.categorySlug,
      stage: r.stage as RoadmapItem['stage'],
      quarterLabel: r.quarterLabel,
      productSlug: r.productSlug,
      publishingStatus: r.publishingStatus,
      displayOrder: r.displayOrder,
    })),
    articles: articlesRows.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      contentHtml: a.contentHtml,
      featuredImage: a.featuredImage,
      authorName: a.authorName,
      authorRole: a.authorRole,
      categorySlug: a.categorySlug,
      categoryName: a.categoryName,
      tags: a.tags ?? [],
      readingTimeMinutes: a.readingTimeMinutes,
      publishingStatus: a.publishingStatus,
      isPressRelease: a.isPressRelease,
      relatedProductSlugs: a.relatedProductSlugs ?? [],
      seoTitle: a.seoTitle,
      seoDescription: a.seoDescription,
      publishedAt: a.publishedAt ? toIso(a.publishedAt) : null,
      updatedAt: toIso(a.updatedAt),
    })),
    pages: pagesRows.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      section: p.section as StaticPage['section'],
      contentParagraphs: p.contentParagraphs ?? [],
      requiresOwnerReview: p.requiresOwnerReview,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      updatedAt: toIso(p.updatedAt),
    })),
    mediaAssets: mediaRows.map((m) => ({
      id: m.id,
      filename: m.filename,
      url: m.url,
      uploadthingKey: m.uploadthingKey ?? null,
      mimeType: m.mimeType,
      sizeBytes: m.sizeBytes,
      folder: m.folder,
      category: m.category,
      altText: m.altText,
      isPrivate: m.isPrivate,
      storageProvider: m.storageProvider === 'bundled' ? 'bundled' : 'uploadthing',
      usedBy: m.usedBy ?? [],
      uploadedBy: m.uploadedBy,
      createdAt: toIso(m.createdAt),
    })),
    newsletterSubscribers: newsletterRows.map((n) => ({
      id: n.id,
      email: n.email,
      name: n.name,
      status: n.status === 'unsubscribed' ? 'unsubscribed' : 'active',
      consentRecordedAt: toIso(n.consentRecordedAt),
      unsubscribeToken: n.unsubscribeToken,
      source: n.source,
    })),
    productSubscriptions: productSubRows.map((s) => ({
      id: s.id,
      productSlug: productSlugById.get(s.productId) ?? '',
      productName: productNameById.get(s.productId) ?? 'Zunify Product',
      email: s.email,
      subscriptionType: s.subscriptionType === 'updates' ? 'updates' : 'launch',
      status: s.status === 'unsubscribed' ? 'unsubscribed' : 'active',
      consentRecordedAt: toIso(s.consentRecordedAt),
      unsubscribeToken: s.unsubscribeToken,
    })),
    contactMessages: contactRows.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      category: c.category as ContactMessage['category'],
      subject: c.subject,
      message: c.message,
      status: c.status as ContactMessage['status'],
      internalNotes: c.internalNotes,
      createdAt: toIso(c.createdAt),
    })),
    jobListings: jobListingRows.map((j) => ({
      id: j.id,
      slug: j.slug,
      title: j.title,
      category: j.category,
      employmentType: j.employmentType as JobListing['employmentType'],
      location: j.location,
      isRemote: j.isRemote,
      description: j.description,
      requirements: j.requirements ?? [],
      publishingStatus: j.publishingStatus,
      createdAt: toIso(j.createdAt),
    })),
    jobApplications: jobAppRows.map((a) => ({
      id: a.id,
      jobId: a.jobId,
      jobTitle: jobTitleById.get(a.jobId) ?? 'Open Role',
      applicantName: a.applicantName,
      applicantEmail: a.applicantEmail,
      portfolioUrl: a.portfolioUrl,
      coverNote: a.coverNote,
      resumeAssetId: a.resumeAssetId ?? null,
      resumeFilename: a.resumeFilename ?? null,
      status: a.status as JobApplication['status'],
      createdAt: toIso(a.createdAt),
    })),
    redirects: redirectRows.map((r) => ({
      id: r.id,
      fromPath: r.fromPath,
      toPath: r.toPath,
      statusCode: r.statusCode === 302 ? 302 : 301,
      enabled: r.enabled,
    })),
    users: userRows.map((u) => ({
      id: u.id,
      neonAuthUserId: u.neonAuthUserId ?? null,
      email: u.email,
      displayName: u.displayName,
      role: u.role,
      active: u.active,
      authProvider: 'neon-auth',
      createdAt: toIso(u.createdAt),
      lastLoginAt: u.lastLoginAt ? toIso(u.lastLoginAt) : null,
    })),
    auditLogs: auditRows.map((a) => ({
      id: a.id,
      actorEmail: a.actorEmail,
      actorRole: a.actorRole,
      action: a.action,
      resourceType: a.resourceType,
      resourceId: a.resourceId,
      summary: a.summary,
      createdAt: toIso(a.createdAt),
    })),
    adminBootstrapped,
  };
}

// --- Real Neon PostgreSQL Persistence Methods ---

export async function recordAuditLogDb(entry: {
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
}): Promise<AuditLogEntry> {
  const db = requireDb('record audit log');
  const id = `audit-${crypto.randomUUID()}`;
  const createdAt = new Date();
  await db.insert(schema.auditLogs).values({
    id,
    actorEmail: entry.actorEmail,
    actorRole: entry.actorRole,
    action: entry.action,
    resourceType: entry.resourceType,
    resourceId: entry.resourceId,
    summary: entry.summary,
    createdAt,
  });
  return { id, ...entry, createdAt: createdAt.toISOString() };
}

export async function upsertProductDb(product: Product): Promise<void> {
  const db = requireDb('save product');
  const [cat] = await db
    .select()
    .from(schema.productCategories)
    .where(eq(schema.productCategories.slug, product.categorySlug))
    .limit(1);

  if (!cat) {
    throw new Error(`Unknown product category slug "${product.categorySlug}".`);
  }

  const allPlatforms = await db.select().from(schema.productPlatforms);
  const platformIdBySlug = new Map(allPlatforms.map((p) => [p.slug, p.id]));

  await db
    .insert(schema.products)
    .values({
      id: product.id,
      slug: product.slug,
      name: product.name,
      tagline: product.tagline,
      shortDescription: product.shortDescription,
      overview: product.overview,
      categoryId: cat.id,
      lifecycleStatus: product.lifecycleStatus,
      publishingStatus: product.publishingStatus,
      featured: product.featured,
      showInLauncher: product.showInLauncher,
      launcherOrder: product.launcherOrder,
      displayOrder: product.displayOrder,
      accentColor: product.accentColor,
      secondaryColor: product.secondaryColor,
      iconKey: product.iconKey,
      officialUrl: product.officialUrl,
      expectedLaunchDate: product.expectedLaunchDate,
      launchDateConfirmed: product.launchDateConfirmed,
      systemRequirements: product.systemRequirements,
      intendedAudience: product.intendedAudience,
      benefits: product.benefits,
      screenshots: product.screenshots,
      promoVideoUrl: product.promoVideoUrl,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      createdAt: new Date(product.createdAt),
      updatedAt: new Date(product.updatedAt),
    })
    .onConflictDoUpdate({
      target: schema.products.id,
      set: {
        slug: product.slug,
        name: product.name,
        tagline: product.tagline,
        shortDescription: product.shortDescription,
        overview: product.overview,
        categoryId: cat.id,
        lifecycleStatus: product.lifecycleStatus,
        publishingStatus: product.publishingStatus,
        featured: product.featured,
        showInLauncher: product.showInLauncher,
        launcherOrder: product.launcherOrder,
        displayOrder: product.displayOrder,
        accentColor: product.accentColor,
        secondaryColor: product.secondaryColor,
        iconKey: product.iconKey,
        officialUrl: product.officialUrl,
        expectedLaunchDate: product.expectedLaunchDate,
        launchDateConfirmed: product.launchDateConfirmed,
        systemRequirements: product.systemRequirements,
        intendedAudience: product.intendedAudience,
        benefits: product.benefits,
        screenshots: product.screenshots,
        promoVideoUrl: product.promoVideoUrl,
        seoTitle: product.seoTitle,
        seoDescription: product.seoDescription,
        updatedAt: new Date(product.updatedAt),
      },
    });

  // Sync child relational records
  await db
    .delete(schema.productPlatformAssignments)
    .where(eq(schema.productPlatformAssignments.productId, product.id));
  for (const pSlug of product.platforms) {
    const platformId = platformIdBySlug.get(pSlug);
    if (!platformId) continue;
    await db
      .insert(schema.productPlatformAssignments)
      .values({
        id: `ppa-${product.id}-${pSlug}`,
        productId: product.id,
        platformId,
      })
      .onConflictDoNothing();
  }

  await db.delete(schema.productFeatures).where(eq(schema.productFeatures.productId, product.id));
  for (let i = 0; i < product.features.length; i++) {
    const f = product.features[i];
    await db.insert(schema.productFeatures).values({
      id: f.id,
      productId: product.id,
      title: f.title,
      description: f.description,
      isAvailable: f.isAvailable,
      displayOrder: i + 1,
    });
  }

  await db.delete(schema.productFaqs).where(eq(schema.productFaqs.productId, product.id));
  for (let i = 0; i < product.faqs.length; i++) {
    const q = product.faqs[i];
    await db.insert(schema.productFaqs).values({
      id: q.id,
      productId: product.id,
      question: q.question,
      answer: q.answer,
      displayOrder: i + 1,
    });
  }

  await db.delete(schema.productReleases).where(eq(schema.productReleases.productId, product.id));
  for (const rel of product.releases) {
    await db.insert(schema.productReleases).values({
      id: rel.id,
      productId: product.id,
      version: rel.version,
      title: rel.title,
      notes: rel.notes,
      releasedAt: new Date(rel.releasedAt),
    });
  }

  await db.delete(schema.productDownloads).where(eq(schema.productDownloads.productId, product.id));
  for (const dl of product.downloads) {
    await db.insert(schema.productDownloads).values({
      id: dl.id,
      productId: product.id,
      platformSlug: dl.platform,
      label: dl.label,
      url: dl.url,
      version: dl.version ?? null,
      checksum: dl.checksum ?? null,
    });
  }

  for (const hist of product.statusHistory) {
    await db
      .insert(schema.productStatusHistory)
      .values({
        id: hist.id,
        productId: product.id,
        fromStatus: hist.fromStatus,
        toStatus: hist.toStatus,
        changedBy: hist.changedBy,
        note: hist.note,
        changedAt: new Date(hist.changedAt),
      })
      .onConflictDoNothing();
  }
}

export async function deleteProductDb(productId: string): Promise<void> {
  const db = requireDb('delete product');
  await db.delete(schema.products).where(eq(schema.products.id, productId));
}

export async function upsertCategoryDb(cat: ProductCategory): Promise<void> {
  const db = requireDb('save category');
  await db
    .insert(schema.productCategories)
    .values({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      shortName: cat.shortName,
      description: cat.description,
      accentColor: cat.accentColor,
      displayOrder: cat.displayOrder,
    })
    .onConflictDoUpdate({
      target: schema.productCategories.id,
      set: {
        slug: cat.slug,
        name: cat.name,
        shortName: cat.shortName,
        description: cat.description,
        accentColor: cat.accentColor,
        displayOrder: cat.displayOrder,
      },
    });
}

export async function deleteCategoryDb(categoryId: string): Promise<void> {
  const db = requireDb('delete category');
  await db.delete(schema.productCategories).where(eq(schema.productCategories.id, categoryId));
}

export async function saveSettingsDb(settings: SiteSettings): Promise<void> {
  const db = requireDb('save site settings');
  await db
    .insert(schema.siteSettings)
    .values({ id: 'default', payload: settings, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: schema.siteSettings.id,
      set: { payload: settings, updatedAt: new Date() },
    });
}

export async function replaceHomepageSectionsDb(sections: HomepageSectionConfig[]): Promise<void> {
  const db = requireDb('save homepage sections');
  await db.delete(schema.homepageSections);
  for (const sec of sections) {
    await db.insert(schema.homepageSections).values(sec);
  }
}

export async function replaceNavigationItemsDb(items: NavItemConfig[]): Promise<void> {
  const db = requireDb('save navigation');
  await db.delete(schema.navigationItems);
  for (const item of items) {
    await db.insert(schema.navigationItems).values({
      id: item.id,
      label: item.label,
      href: item.href,
      group: item.group,
      description: item.description ?? null,
      displayOrder: item.displayOrder,
      enabled: item.enabled,
    });
  }
}

export async function replaceFooterColumnsDb(columns: FooterColumnConfig[]): Promise<void> {
  const db = requireDb('save footer');
  await db.delete(schema.footerSections);
  for (const col of columns) {
    await db.insert(schema.footerSections).values(col);
  }
}

export async function upsertLeadershipDb(profile: LeadershipProfile): Promise<void> {
  const db = requireDb('save leadership profile');
  await db
    .insert(schema.leadershipProfiles)
    .values(profile)
    .onConflictDoUpdate({
      target: schema.leadershipProfiles.id,
      set: {
        name: profile.name,
        officialTitle: profile.officialTitle,
        biography: profile.biography,
        responsibilities: profile.responsibilities,
        photoUrl: profile.photoUrl,
        socialLinks: profile.socialLinks,
        displayOrder: profile.displayOrder,
        isPublished: profile.isPublished,
      },
    });
}

export async function deleteLeadershipDb(id: string): Promise<void> {
  const db = requireDb('delete leadership profile');
  await db.delete(schema.leadershipProfiles).where(eq(schema.leadershipProfiles.id, id));
}

export async function upsertCommitmentDb(item: CommitmentItem): Promise<void> {
  const db = requireDb('save commitment');
  await db
    .insert(schema.companyCommitments)
    .values(item)
    .onConflictDoUpdate({
      target: schema.companyCommitments.id,
      set: {
        slug: item.slug,
        title: item.title,
        shortDescription: item.shortDescription,
        bodyParagraphs: item.bodyParagraphs,
        principles: item.principles,
        displayOrder: item.displayOrder,
      },
    });
}

export async function upsertInnovationDb(item: InnovationItem): Promise<void> {
  const db = requireDb('save innovation project');
  await db
    .insert(schema.innovationProjects)
    .values({
      id: item.id,
      slug: item.slug,
      section: item.section,
      title: item.title,
      summary: item.summary,
      details: item.details,
      stage: item.stage,
      publishingStatus: item.publishingStatus,
      relatedProductSlugs: item.relatedProductSlugs,
      updatedAt: new Date(item.updatedAt),
    })
    .onConflictDoUpdate({
      target: schema.innovationProjects.id,
      set: {
        slug: item.slug,
        section: item.section,
        title: item.title,
        summary: item.summary,
        details: item.details,
        stage: item.stage,
        publishingStatus: item.publishingStatus,
        relatedProductSlugs: item.relatedProductSlugs,
        updatedAt: new Date(item.updatedAt),
      },
    });
}

export async function deleteInnovationDb(id: string): Promise<void> {
  const db = requireDb('delete innovation project');
  await db.delete(schema.innovationProjects).where(eq(schema.innovationProjects.id, id));
}

export async function upsertRoadmapDb(item: RoadmapItem): Promise<void> {
  const db = requireDb('save roadmap item');
  await db
    .insert(schema.roadmapItems)
    .values(item)
    .onConflictDoUpdate({
      target: schema.roadmapItems.id,
      set: {
        title: item.title,
        description: item.description,
        categorySlug: item.categorySlug,
        stage: item.stage,
        quarterLabel: item.quarterLabel,
        productSlug: item.productSlug,
        publishingStatus: item.publishingStatus,
        displayOrder: item.displayOrder,
      },
    });
}

export async function deleteRoadmapDb(id: string): Promise<void> {
  const db = requireDb('delete roadmap item');
  await db.delete(schema.roadmapItems).where(eq(schema.roadmapItems.id, id));
}

export async function upsertArticleDb(art: Article): Promise<void> {
  const db = requireDb('save article');
  await db
    .insert(schema.articles)
    .values({
      id: art.id,
      slug: art.slug,
      title: art.title,
      excerpt: art.excerpt,
      contentHtml: art.contentHtml,
      featuredImage: art.featuredImage,
      authorName: art.authorName,
      authorRole: art.authorRole,
      categorySlug: art.categorySlug,
      categoryName: art.categoryName,
      tags: art.tags,
      readingTimeMinutes: art.readingTimeMinutes,
      publishingStatus: art.publishingStatus,
      isPressRelease: art.isPressRelease,
      relatedProductSlugs: art.relatedProductSlugs,
      seoTitle: art.seoTitle,
      seoDescription: art.seoDescription,
      publishedAt: art.publishedAt ? new Date(art.publishedAt) : null,
      updatedAt: new Date(art.updatedAt),
    })
    .onConflictDoUpdate({
      target: schema.articles.id,
      set: {
        slug: art.slug,
        title: art.title,
        excerpt: art.excerpt,
        contentHtml: art.contentHtml,
        featuredImage: art.featuredImage,
        authorName: art.authorName,
        authorRole: art.authorRole,
        categorySlug: art.categorySlug,
        categoryName: art.categoryName,
        tags: art.tags,
        readingTimeMinutes: art.readingTimeMinutes,
        publishingStatus: art.publishingStatus,
        isPressRelease: art.isPressRelease,
        relatedProductSlugs: art.relatedProductSlugs,
        seoTitle: art.seoTitle,
        seoDescription: art.seoDescription,
        publishedAt: art.publishedAt ? new Date(art.publishedAt) : null,
        updatedAt: new Date(art.updatedAt),
      },
    });
}

export async function deleteArticleDb(id: string): Promise<void> {
  const db = requireDb('delete article');
  await db.delete(schema.articles).where(eq(schema.articles.id, id));
}

export async function upsertPageDb(page: StaticPage): Promise<void> {
  const db = requireDb('save page');
  await db
    .insert(schema.pages)
    .values({
      id: page.id,
      slug: page.slug,
      title: page.title,
      subtitle: page.subtitle,
      section: page.section,
      contentParagraphs: page.contentParagraphs,
      requiresOwnerReview: page.requiresOwnerReview,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      updatedAt: new Date(page.updatedAt),
    })
    .onConflictDoUpdate({
      target: schema.pages.id,
      set: {
        title: page.title,
        subtitle: page.subtitle,
        contentParagraphs: page.contentParagraphs,
        requiresOwnerReview: page.requiresOwnerReview,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        updatedAt: new Date(page.updatedAt),
      },
    });
}

export async function upsertMediaAssetDb(asset: MediaAsset): Promise<void> {
  const db = requireDb('save media asset');
  await db
    .insert(schema.mediaAssets)
    .values({
      id: asset.id,
      filename: asset.filename,
      url: asset.url,
      uploadthingKey: asset.uploadthingKey,
      mimeType: asset.mimeType,
      sizeBytes: asset.sizeBytes,
      folder: asset.folder,
      category: asset.category,
      altText: asset.altText,
      isPrivate: asset.isPrivate,
      storageProvider: asset.storageProvider,
      usedBy: asset.usedBy,
      uploadedBy: asset.uploadedBy,
      createdAt: new Date(asset.createdAt),
    })
    .onConflictDoUpdate({
      target: schema.mediaAssets.id,
      set: {
        filename: asset.filename,
        url: asset.url,
        uploadthingKey: asset.uploadthingKey,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        folder: asset.folder,
        category: asset.category,
        altText: asset.altText,
        isPrivate: asset.isPrivate,
        storageProvider: asset.storageProvider,
        usedBy: asset.usedBy,
      },
    });
}

export async function getMediaAssetByIdDb(id: string): Promise<MediaAsset | null> {
  const db = requireDb('read media asset');
  const [row] = await db.select().from(schema.mediaAssets).where(eq(schema.mediaAssets.id, id)).limit(1);
  if (!row) return null;
  return {
    id: row.id,
    filename: row.filename,
    url: row.url,
    uploadthingKey: row.uploadthingKey ?? null,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    folder: row.folder,
    category: row.category,
    altText: row.altText,
    isPrivate: row.isPrivate,
    storageProvider: row.storageProvider === 'bundled' ? 'bundled' : 'uploadthing',
    usedBy: row.usedBy ?? [],
    uploadedBy: row.uploadedBy,
    createdAt: toIso(row.createdAt),
  };
}

export async function deleteMediaAssetDb(id: string): Promise<void> {
  const db = requireDb('delete media asset');
  await db.delete(schema.mediaAssets).where(eq(schema.mediaAssets.id, id));
}

export async function upsertNewsletterSubscriberDb(sub: NewsletterSubscriber): Promise<void> {
  const db = requireDb('save newsletter subscription');
  await db
    .insert(schema.newsletterSubscribers)
    .values({
      id: sub.id,
      email: sub.email,
      name: sub.name,
      status: sub.status,
      unsubscribeToken: sub.unsubscribeToken,
      source: sub.source,
      consentRecordedAt: new Date(sub.consentRecordedAt),
    })
    .onConflictDoUpdate({
      target: schema.newsletterSubscribers.email,
      set: {
        name: sub.name,
        status: sub.status,
        consentRecordedAt: new Date(sub.consentRecordedAt),
      },
    });
}

export async function unsubscribeByTokenDb(token: string): Promise<boolean> {
  const db = requireDb('process unsubscribe');
  const updatedNews = await db
    .update(schema.newsletterSubscribers)
    .set({ status: 'unsubscribed' })
    .where(eq(schema.newsletterSubscribers.unsubscribeToken, token))
    .returning({ id: schema.newsletterSubscribers.id });

  const updatedProd = await db
    .update(schema.productSubscriptions)
    .set({ status: 'unsubscribed' })
    .where(eq(schema.productSubscriptions.unsubscribeToken, token))
    .returning({ id: schema.productSubscriptions.id });

  return updatedNews.length > 0 || updatedProd.length > 0;
}

export async function upsertProductSubscriptionDb(input: {
  id: string;
  productId: string;
  email: string;
  subscriptionType: 'launch' | 'updates';
  status: 'active' | 'unsubscribed';
  unsubscribeToken: string;
  consentRecordedAt: string;
}): Promise<void> {
  const db = requireDb('save product subscription');
  await db
    .insert(schema.productSubscriptions)
    .values({
      id: input.id,
      productId: input.productId,
      email: input.email,
      subscriptionType: input.subscriptionType,
      status: input.status,
      unsubscribeToken: input.unsubscribeToken,
      consentRecordedAt: new Date(input.consentRecordedAt),
    })
    .onConflictDoUpdate({
      target: [schema.productSubscriptions.productId, schema.productSubscriptions.email],
      set: {
        subscriptionType: input.subscriptionType,
        status: input.status,
        consentRecordedAt: new Date(input.consentRecordedAt),
      },
    });
}

export async function upsertContactMessageDb(msg: ContactMessage): Promise<void> {
  const db = requireDb('save contact message');
  await db
    .insert(schema.contactMessages)
    .values({
      id: msg.id,
      name: msg.name,
      email: msg.email,
      category: msg.category,
      subject: msg.subject,
      message: msg.message,
      status: msg.status,
      internalNotes: msg.internalNotes,
      createdAt: new Date(msg.createdAt),
    })
    .onConflictDoUpdate({
      target: schema.contactMessages.id,
      set: {
        status: msg.status,
        internalNotes: msg.internalNotes,
      },
    });
}

export async function upsertJobListingDb(job: JobListing): Promise<void> {
  const db = requireDb('save job listing');
  await db
    .insert(schema.jobListings)
    .values({
      id: job.id,
      slug: job.slug,
      title: job.title,
      category: job.category,
      employmentType: job.employmentType,
      location: job.location,
      isRemote: job.isRemote,
      description: job.description,
      requirements: job.requirements,
      publishingStatus: job.publishingStatus,
      createdAt: new Date(job.createdAt),
    })
    .onConflictDoUpdate({
      target: schema.jobListings.id,
      set: {
        slug: job.slug,
        title: job.title,
        category: job.category,
        employmentType: job.employmentType,
        location: job.location,
        isRemote: job.isRemote,
        description: job.description,
        requirements: job.requirements,
        publishingStatus: job.publishingStatus,
      },
    });
}

export async function deleteJobListingDb(id: string): Promise<void> {
  const db = requireDb('delete job listing');
  await db.delete(schema.jobListings).where(eq(schema.jobListings.id, id));
}

export async function upsertJobApplicationDb(app: JobApplication): Promise<void> {
  const db = requireDb('save job application');
  await db
    .insert(schema.jobApplications)
    .values({
      id: app.id,
      jobId: app.jobId,
      applicantName: app.applicantName,
      applicantEmail: app.applicantEmail,
      portfolioUrl: app.portfolioUrl,
      coverNote: app.coverNote,
      resumeAssetId: app.resumeAssetId,
      resumeFilename: app.resumeFilename,
      status: app.status,
      createdAt: new Date(app.createdAt),
    })
    .onConflictDoUpdate({
      target: schema.jobApplications.id,
      set: { status: app.status },
    });
}

export async function upsertRedirectDb(rule: RedirectRule): Promise<void> {
  const db = requireDb('save redirect rule');
  await db
    .insert(schema.redirects)
    .values(rule)
    .onConflictDoUpdate({
      target: schema.redirects.id,
      set: {
        fromPath: rule.fromPath,
        toPath: rule.toPath,
        statusCode: rule.statusCode,
        enabled: rule.enabled,
      },
    });
}

export async function deleteRedirectDb(id: string): Promise<void> {
  const db = requireDb('delete redirect rule');
  await db.delete(schema.redirects).where(eq(schema.redirects.id, id));
}

// --- User Profile & Bootstrap Flag Queries (Neon Auth RBAC) ---

export async function findUserProfileByNeonAuthId(neonAuthUserId: string): Promise<AdminUserProfile | null> {
  const db = getDb();
  if (!db) return null;
  const [row] = await db
    .select()
    .from(schema.userProfiles)
    .where(eq(schema.userProfiles.neonAuthUserId, neonAuthUserId))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    neonAuthUserId: row.neonAuthUserId ?? null,
    email: row.email,
    displayName: row.displayName,
    role: row.role,
    active: row.active,
    authProvider: 'neon-auth',
    createdAt: toIso(row.createdAt),
    lastLoginAt: row.lastLoginAt ? toIso(row.lastLoginAt) : null,
  };
}

export async function findUserProfileByEmail(email: string): Promise<AdminUserProfile | null> {
  const db = getDb();
  if (!db) return null;
  const normalized = email.trim().toLowerCase();
  const [row] = await db
    .select()
    .from(schema.userProfiles)
    .where(eq(schema.userProfiles.email, normalized))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    neonAuthUserId: row.neonAuthUserId ?? null,
    email: row.email,
    displayName: row.displayName,
    role: row.role,
    active: row.active,
    authProvider: 'neon-auth',
    createdAt: toIso(row.createdAt),
    lastLoginAt: row.lastLoginAt ? toIso(row.lastLoginAt) : null,
  };
}

export async function upsertUserProfileDb(profile: AdminUserProfile): Promise<void> {
  const db = requireDb('save administrator profile');
  await db
    .insert(schema.userProfiles)
    .values({
      id: profile.id,
      neonAuthUserId: profile.neonAuthUserId,
      email: profile.email.trim().toLowerCase(),
      displayName: profile.displayName,
      role: profile.role,
      active: profile.active,
      authProvider: 'neon-auth',
      createdAt: new Date(profile.createdAt),
      lastLoginAt: profile.lastLoginAt ? new Date(profile.lastLoginAt) : null,
    })
    .onConflictDoUpdate({
      target: schema.userProfiles.id,
      set: {
        neonAuthUserId: profile.neonAuthUserId,
        displayName: profile.displayName,
        role: profile.role,
        active: profile.active,
        lastLoginAt: profile.lastLoginAt ? new Date(profile.lastLoginAt) : null,
      },
    });
}

export async function isSuperAdminBootstrapCompletedDb(): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  const [flag] = await db
    .select()
    .from(schema.systemFlags)
    .where(eq(schema.systemFlags.key, 'super_admin_bootstrap_completed'))
    .limit(1);

  if ((flag?.value as { completed?: boolean } | undefined)?.completed) {
    return true;
  }

  const superAdmins = await db
    .select({ id: schema.userProfiles.id })
    .from(schema.userProfiles)
    .where(eq(schema.userProfiles.role, 'Super Admin'))
    .limit(1);

  return superAdmins.length > 0;
}

export async function markSuperAdminBootstrapCompletedDb(meta: {
  email: string;
  neonAuthUserId: string;
}): Promise<void> {
  const db = requireDb('lock super admin bootstrap');
  await db
    .insert(schema.systemFlags)
    .values({
      key: 'super_admin_bootstrap_completed',
      value: {
        completed: true,
        completedAt: new Date().toISOString(),
        email: meta.email,
        neonAuthUserId: meta.neonAuthUserId,
      },
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: schema.systemFlags.key,
      set: {
        value: {
          completed: true,
          completedAt: new Date().toISOString(),
          email: meta.email,
          neonAuthUserId: meta.neonAuthUserId,
        },
        updatedAt: new Date(),
      },
    });
}

export async function checkNeonDatabaseHealth(): Promise<{
  status: 'Verified' | 'Unverified' | 'Unavailable';
  provider: string;
  detail: string;
  publicTables?: number;
  neonAuthTables?: number;
  migrationsApplied?: number;
  seededProducts?: number;
  seededCategories?: number;
}> {
  const dbUrl = getDatabaseUrl();
  if (!dbUrl) {
    return {
      status: 'Unverified',
      provider: 'Neon PostgreSQL',
      detail: isProductionRuntime()
        ? 'DATABASE_URL is missing in production. All writes and data endpoints are blocked until configured.'
        : 'DATABASE_URL is not configured. Public catalog is serving read-only seed data in non-production preview; database persistence is disabled until DATABASE_URL is set.',
    };
  }
  try {
    const sql = neon(dbUrl);
    await sql`SELECT 1 AS ok`;
    const tableCounts = await sql`
      SELECT table_schema, COUNT(*)::int AS cnt
      FROM information_schema.tables
      WHERE table_type = 'BASE TABLE'
        AND table_schema IN ('public', 'neon_auth')
      GROUP BY table_schema
    `;
    const publicTables =
      Number(tableCounts.find((r) => r.table_schema === 'public')?.cnt ?? 0);
    const neonAuthTables =
      Number(tableCounts.find((r) => r.table_schema === 'neon_auth')?.cnt ?? 0);

    let migrationsApplied = 0;
    try {
      const migRows = await sql`SELECT COUNT(*)::int AS cnt FROM drizzle.__drizzle_migrations`;
      migrationsApplied = Number(migRows[0]?.cnt ?? 0);
    } catch {
      migrationsApplied = 0;
    }

    let seededProducts = 0;
    let seededCategories = 0;
    try {
      const prodRows = await sql`SELECT COUNT(*)::int AS cnt FROM public.products`;
      const catRows = await sql`SELECT COUNT(*)::int AS cnt FROM public.product_categories`;
      seededProducts = Number(prodRows[0]?.cnt ?? 0);
      seededCategories = Number(catRows[0]?.cnt ?? 0);
    } catch {
      // tables may not be migrated yet
    }

    return {
      status: 'Verified',
      provider: 'Neon PostgreSQL',
      detail: 'Live Neon PostgreSQL connection verified via Drizzle ORM.',
      publicTables,
      neonAuthTables,
      migrationsApplied,
      seededProducts,
      seededCategories,
    };
  } catch {
    return {
      status: 'Unavailable',
      provider: 'Neon PostgreSQL',
      detail: 'DATABASE_URL is configured, but the PostgreSQL connection check failed.',
    };
  }
}
