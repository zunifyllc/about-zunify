import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema.js';
import { createInitialSeedData } from '../shared/seedData.js';

/**
 * Idempotent Neon PostgreSQL seed helper for About Zunify.
 * Safely inserts initial 50 products (all unverified products initialized as Coming Soon),
 * 5 categories, 15 platforms, product relationships, features, FAQs, company drafts,
 * and site settings using onConflictDoNothing() — never resets or overwrites production data.
 */
export async function seedAboutZunifyDatabase(
  db: NeonHttpDatabase<typeof schema>
): Promise<{ products: number; categories: number; articles: number }> {
  const seed = createInitialSeedData();

  for (const cat of seed.categories) {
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
      .onConflictDoNothing();
  }

  for (const plat of seed.platforms) {
    await db
      .insert(schema.productPlatforms)
      .values({
        id: plat.id,
        slug: plat.slug,
        name: plat.name,
        routePath: plat.routePath,
        description: plat.description,
        displayOrder: plat.displayOrder,
      })
      .onConflictDoNothing();
  }

  const categoryIdBySlug = new Map(seed.categories.map((c) => [c.slug, c.id]));
  const platformIdBySlug = new Map(seed.platforms.map((p) => [p.slug, p.id]));
  const productIdBySlug = new Map(seed.products.map((p) => [p.slug, p.id]));

  for (const prod of seed.products) {
    const categoryId = categoryIdBySlug.get(prod.categorySlug);
    if (!categoryId) continue;

    await db
      .insert(schema.products)
      .values({
        id: prod.id,
        slug: prod.slug,
        name: prod.name,
        tagline: prod.tagline,
        shortDescription: prod.shortDescription,
        overview: prod.overview,
        categoryId,
        lifecycleStatus: prod.lifecycleStatus,
        publishingStatus: prod.publishingStatus,
        featured: prod.featured,
        showInLauncher: prod.showInLauncher,
        launcherOrder: prod.launcherOrder,
        displayOrder: prod.displayOrder,
        accentColor: prod.accentColor,
        secondaryColor: prod.secondaryColor,
        iconKey: prod.iconKey,
        officialUrl: prod.officialUrl,
        expectedLaunchDate: prod.expectedLaunchDate,
        launchDateConfirmed: prod.launchDateConfirmed,
        systemRequirements: prod.systemRequirements,
        intendedAudience: prod.intendedAudience,
        benefits: prod.benefits,
        screenshots: prod.screenshots,
        promoVideoUrl: prod.promoVideoUrl,
        seoTitle: prod.seoTitle,
        seoDescription: prod.seoDescription,
      })
      .onConflictDoNothing();

    for (const platSlug of prod.platforms) {
      const platformId = platformIdBySlug.get(platSlug);
      if (!platformId) continue;
      await db
        .insert(schema.productPlatformAssignments)
        .values({
          id: `ppa-${prod.id}-${platSlug}`,
          productId: prod.id,
          platformId,
        })
        .onConflictDoNothing();
    }

    for (let i = 0; i < prod.features.length; i++) {
      const f = prod.features[i];
      await db
        .insert(schema.productFeatures)
        .values({
          id: f.id,
          productId: prod.id,
          title: f.title,
          description: f.description,
          isAvailable: f.isAvailable,
          displayOrder: i + 1,
        })
        .onConflictDoNothing();
    }

    for (let i = 0; i < prod.faqs.length; i++) {
      const q = prod.faqs[i];
      await db
        .insert(schema.productFaqs)
        .values({
          id: q.id,
          productId: prod.id,
          question: q.question,
          answer: q.answer,
          displayOrder: i + 1,
        })
        .onConflictDoNothing();
    }
  }

  for (const prod of seed.products) {
    for (const relSlug of prod.relatedSlugs) {
      const relatedProductId = productIdBySlug.get(relSlug);
      if (!relatedProductId || relatedProductId === prod.id) continue;
      await db
        .insert(schema.productRelationships)
        .values({
          id: `prel-${prod.id}-${relatedProductId}`,
          productId: prod.id,
          relatedProductId,
        })
        .onConflictDoNothing();
    }
  }

  await db
    .insert(schema.siteSettings)
    .values({
      id: 'default',
      payload: seed.settings,
    })
    .onConflictDoNothing();

  for (const sec of seed.homepageSections) {
    await db.insert(schema.homepageSections).values(sec).onConflictDoNothing();
  }
  for (const nav of seed.navigationItems) {
    await db.insert(schema.navigationItems).values(nav).onConflictDoNothing();
  }
  for (const foot of seed.footerColumns) {
    await db.insert(schema.footerSections).values(foot).onConflictDoNothing();
  }
  for (const lead of seed.leadership) {
    await db.insert(schema.leadershipProfiles).values(lead).onConflictDoNothing();
  }
  for (const comm of seed.commitments) {
    await db.insert(schema.companyCommitments).values(comm).onConflictDoNothing();
  }
  for (const inn of seed.innovation) {
    await db
      .insert(schema.innovationProjects)
      .values({
        id: inn.id,
        slug: inn.slug,
        section: inn.section,
        title: inn.title,
        summary: inn.summary,
        details: inn.details,
        stage: inn.stage,
        publishingStatus: inn.publishingStatus,
        relatedProductSlugs: inn.relatedProductSlugs,
      })
      .onConflictDoNothing();
  }
  for (const rm of seed.roadmap) {
    await db.insert(schema.roadmapItems).values(rm).onConflictDoNothing();
  }
  for (const art of seed.articles) {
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
      })
      .onConflictDoNothing();
  }
  for (const page of seed.pages) {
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
      })
      .onConflictDoNothing();
  }
  for (const asset of seed.mediaAssets) {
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
      })
      .onConflictDoNothing();
  }

  return {
    products: seed.products.length,
    categories: seed.categories.length,
    articles: seed.articles.length,
  };
}

async function runCliSeed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not configured. Set DATABASE_URL in your environment before running db:seed.');
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql, { schema });
  console.log('Seeding About Zunify Neon PostgreSQL database (idempotent)...');
  const result = await seedAboutZunifyDatabase(db);
  console.log(`Seed complete: ${result.products} products, ${result.categories} categories, ${result.articles} articles.`);
}

const isDirectSeedEntry =
  typeof process.argv[1] === 'string' &&
  (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'));

if (isDirectSeedEntry) {
  runCliSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
