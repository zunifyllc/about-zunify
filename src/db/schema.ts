import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

// --- Enums ---

export const lifecycleStatusEnum = pgEnum('product_lifecycle_status', [
  'Planned',
  'Research',
  'In Development',
  'Alpha',
  'Beta',
  'Coming Soon',
  'Live',
  'Maintenance',
  'Discontinued',
  'Archived',
]);

export const publishingStatusEnum = pgEnum('publishing_status', [
  'Draft',
  'Pending Review',
  'Scheduled',
  'Published',
  'Private',
  'Archived',
]);

export const adminRoleEnum = pgEnum('admin_role', [
  'Super Admin',
  'Admin',
  'Product Manager',
  'Editor',
  'Media Manager',
  'Viewer',
]);

// --- 1. Product Tables ---

export const productCategories = pgTable(
  'product_categories',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    shortName: text('short_name').notNull(),
    description: text('description').notNull(),
    accentColor: text('accent_color').notNull().default('#1A73E8'),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('product_categories_slug_idx').on(table.slug)]
);

export const productPlatforms = pgTable(
  'product_platforms',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    routePath: text('route_path').notNull(),
    description: text('description').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [uniqueIndex('product_platforms_slug_idx').on(table.slug)]
);

export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    tagline: text('tagline').notNull(),
    shortDescription: text('short_description').notNull(),
    overview: text('overview').notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => productCategories.id, { onDelete: 'restrict' }),
    lifecycleStatus: lifecycleStatusEnum('lifecycle_status').notNull().default('Coming Soon'),
    publishingStatus: publishingStatusEnum('publishing_status').notNull().default('Published'),
    featured: boolean('featured').notNull().default(false),
    showInLauncher: boolean('show_in_launcher').notNull().default(true),
    launcherOrder: integer('launcher_order').notNull().default(0),
    displayOrder: integer('display_order').notNull().default(0),
    accentColor: text('accent_color').notNull().default('#1A73E8'),
    secondaryColor: text('secondary_color').notNull().default('#E8F0FE'),
    iconKey: text('icon_key').notNull(),
    officialUrl: text('official_url'),
    expectedLaunchDate: text('expected_launch_date'),
    launchDateConfirmed: boolean('launch_date_confirmed').notNull().default(false),
    systemRequirements: text('system_requirements').notNull().default('Modern web browser'),
    intendedAudience: jsonb('intended_audience').$type<string[]>().notNull().default([]),
    benefits: jsonb('benefits').$type<string[]>().notNull().default([]),
    screenshots: jsonb('screenshots').$type<string[]>().notNull().default([]),
    promoVideoUrl: text('promo_video_url'),
    seoTitle: text('seo_title').notNull(),
    seoDescription: text('seo_description').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('products_slug_idx').on(table.slug),
    index('products_category_idx').on(table.categoryId),
    index('products_lifecycle_idx').on(table.lifecycleStatus),
    index('products_publishing_idx').on(table.publishingStatus),
  ]
);

export const productPlatformAssignments = pgTable(
  'product_platform_assignments',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    platformId: text('platform_id')
      .notNull()
      .references(() => productPlatforms.id, { onDelete: 'cascade' }),
    storeUrl: text('store_url'),
  },
  (table) => [uniqueIndex('product_platform_unique_idx').on(table.productId, table.platformId)]
);

export const productFeatures = pgTable(
  'product_features',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    isAvailable: boolean('is_available').notNull().default(false),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('product_features_product_idx').on(table.productId)]
);

export const productFaqs = pgTable(
  'product_faqs',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    question: text('question').notNull(),
    answer: text('answer').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('product_faqs_product_idx').on(table.productId)]
);

export const productReleases = pgTable(
  'product_releases',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    version: text('version').notNull(),
    title: text('title').notNull(),
    notes: text('notes').notNull(),
    releasedAt: timestamp('released_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('product_releases_product_idx').on(table.productId)]
);

export const productDownloads = pgTable(
  'product_downloads',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    platformSlug: text('platform_slug').notNull(),
    label: text('label').notNull(),
    url: text('url').notNull(),
    version: text('version'),
    checksum: text('checksum'),
  },
  (table) => [index('product_downloads_product_idx').on(table.productId)]
);

export const productRelationships = pgTable(
  'product_relationships',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    relatedProductId: text('related_product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
  },
  (table) => [uniqueIndex('product_rel_unique_idx').on(table.productId, table.relatedProductId)]
);

export const productStatusHistory = pgTable(
  'product_status_history',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    fromStatus: lifecycleStatusEnum('from_status').notNull(),
    toStatus: lifecycleStatusEnum('to_status').notNull(),
    changedBy: text('changed_by').notNull(),
    note: text('note').notNull().default(''),
    changedAt: timestamp('changed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('product_status_history_product_idx').on(table.productId)]
);

export const productSubscriptions = pgTable(
  'product_subscriptions',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    subscriptionType: text('subscription_type').notNull().default('launch'),
    status: text('status').notNull().default('active'),
    unsubscribeToken: text('unsubscribe_token').notNull(),
    consentRecordedAt: timestamp('consent_recorded_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('product_sub_email_idx').on(table.productId, table.email)]
);

// --- 2. Website & Editorial Tables ---

export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey(),
  payload: jsonb('payload').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const navigationItems = pgTable('navigation_items', {
  id: text('id').primaryKey(),
  label: text('label').notNull(),
  href: text('href').notNull(),
  group: text('group').notNull(),
  description: text('description'),
  displayOrder: integer('display_order').notNull().default(0),
  enabled: boolean('enabled').notNull().default(true),
});

export const homepageSections = pgTable('homepage_sections', {
  id: text('id').primaryKey(),
  key: text('key').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  enabled: boolean('enabled').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
});

export const footerSections = pgTable('footer_sections', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  links: jsonb('links').$type<{ label: string; href: string }[]>().notNull().default([]),
  displayOrder: integer('display_order').notNull().default(0),
});

export const pages = pgTable(
  'pages',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull(),
    section: text('section').notNull(),
    contentParagraphs: jsonb('content_paragraphs').$type<string[]>().notNull().default([]),
    requiresOwnerReview: boolean('requires_owner_review').notNull().default(false),
    seoTitle: text('seo_title').notNull(),
    seoDescription: text('seo_description').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('pages_slug_idx').on(table.slug)]
);

export const leadershipProfiles = pgTable('leadership_profiles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  officialTitle: text('official_title').notNull().default(''),
  biography: text('biography').notNull().default(''),
  responsibilities: jsonb('responsibilities').$type<string[]>().notNull().default([]),
  photoUrl: text('photo_url'),
  socialLinks: jsonb('social_links').$type<{ label: string; url: string }[]>().notNull().default([]),
  displayOrder: integer('display_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
});

export const companyCommitments = pgTable(
  'company_commitments',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    shortDescription: text('short_description').notNull(),
    bodyParagraphs: jsonb('body_paragraphs').$type<string[]>().notNull().default([]),
    principles: jsonb('principles')
      .$type<{ title: string; description: string }[]>()
      .notNull()
      .default([]),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [uniqueIndex('commitments_slug_idx').on(table.slug)]
);

// --- 3. Innovation & Roadmap Tables ---

export const innovationProjects = pgTable(
  'innovation_projects',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    section: text('section').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    details: text('details').notNull(),
    stage: text('stage').notNull().default('Exploring'),
    publishingStatus: publishingStatusEnum('publishing_status').notNull().default('Published'),
    relatedProductSlugs: jsonb('related_product_slugs').$type<string[]>().notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('innovation_slug_idx').on(table.slug)]
);

export const roadmapItems = pgTable('roadmap_items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  categorySlug: text('category_slug').notNull(),
  stage: text('stage').notNull().default('Planned'),
  quarterLabel: text('quarter_label').notNull().default('Upcoming'),
  productSlug: text('product_slug'),
  publishingStatus: publishingStatusEnum('publishing_status').notNull().default('Published'),
  displayOrder: integer('display_order').notNull().default(0),
});

// --- 4. Newsroom Tables ---

export const articles = pgTable(
  'articles',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull(),
    contentHtml: text('content_html').notNull(),
    featuredImage: text('featured_image').notNull(),
    authorName: text('author_name').notNull(),
    authorRole: text('author_role').notNull(),
    categorySlug: text('category_slug').notNull(),
    categoryName: text('category_name').notNull(),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    readingTimeMinutes: integer('reading_time_minutes').notNull().default(3),
    publishingStatus: publishingStatusEnum('publishing_status').notNull().default('Draft'),
    isPressRelease: boolean('is_press_release').notNull().default(false),
    relatedProductSlugs: jsonb('related_product_slugs').$type<string[]>().notNull().default([]),
    seoTitle: text('seo_title').notNull(),
    seoDescription: text('seo_description').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('articles_slug_idx').on(table.slug),
    index('articles_status_idx').on(table.publishingStatus),
  ]
);

// --- 5. Media Tables ---

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: text('id').primaryKey(),
    filename: text('filename').notNull(),
    url: text('url').notNull(),
    uploadthingKey: text('uploadthing_key'),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    folder: text('folder').notNull().default('general'),
    category: text('category').notNull().default('General'),
    altText: text('alt_text').notNull().default(''),
    isPrivate: boolean('is_private').notNull().default(false),
    storageProvider: text('storage_provider').notNull().default('uploadthing'),
    usedBy: jsonb('used_by').$type<string[]>().notNull().default([]),
    uploadedBy: text('uploaded_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('media_assets_uploadthing_key_idx').on(table.uploadthingKey),
    index('media_assets_category_idx').on(table.category),
  ]
);

// --- 6. Audience & Careers Tables ---

export const newsletterSubscribers = pgTable(
  'newsletter_subscribers',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    name: text('name').notNull().default(''),
    status: text('status').notNull().default('active'),
    unsubscribeToken: text('unsubscribe_token').notNull(),
    source: text('source').notNull().default('homepage'),
    consentRecordedAt: timestamp('consent_recorded_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('newsletter_email_idx').on(table.email)]
);

export const contactMessages = pgTable(
  'contact_messages',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    category: text('category').notNull(),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    status: text('status').notNull().default('New'),
    internalNotes: text('internal_notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('contact_messages_status_idx').on(table.status)]
);

export const jobListings = pgTable(
  'job_listings',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    category: text('category').notNull(),
    employmentType: text('employment_type').notNull(),
    location: text('location').notNull(),
    isRemote: boolean('is_remote').notNull().default(true),
    description: text('description').notNull(),
    requirements: jsonb('requirements').$type<string[]>().notNull().default([]),
    publishingStatus: publishingStatusEnum('publishing_status').notNull().default('Draft'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('job_listings_slug_idx').on(table.slug)]
);

export const jobApplications = pgTable(
  'job_applications',
  {
    id: text('id').primaryKey(),
    jobId: text('job_id')
      .notNull()
      .references(() => jobListings.id, { onDelete: 'cascade' }),
    applicantName: text('applicant_name').notNull(),
    applicantEmail: text('applicant_email').notNull(),
    portfolioUrl: text('portfolio_url').notNull().default(''),
    coverNote: text('cover_note').notNull(),
    resumeAssetId: text('resume_asset_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
    resumeFilename: text('resume_filename'),
    status: text('status').notNull().default('Received'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('job_applications_job_idx').on(table.jobId)]
);

// --- 7. Authorization & Audit Tables (Application RBAC bound to Neon Auth user IDs) ---

export const userProfiles = pgTable(
  'user_profiles',
  {
    id: text('id').primaryKey(),
    neonAuthUserId: text('neon_auth_user_id'),
    email: text('email').notNull(),
    displayName: text('display_name').notNull(),
    role: adminRoleEnum('role').notNull().default('Viewer'),
    active: boolean('active').notNull().default(true),
    authProvider: text('auth_provider').notNull().default('neon-auth'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('user_profiles_email_idx').on(table.email),
    uniqueIndex('user_profiles_neon_auth_uid_idx').on(table.neonAuthUserId),
  ]
);

export const systemFlags = pgTable('system_flags', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: text('id').primaryKey(),
    actorEmail: text('actor_email').notNull(),
    actorRole: adminRoleEnum('actor_role').notNull(),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id').notNull(),
    summary: text('summary').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('audit_logs_created_idx').on(table.createdAt)]
);

// --- 8. SEO & Redirects Tables ---

export const redirects = pgTable(
  'redirects',
  {
    id: text('id').primaryKey(),
    fromPath: text('from_path').notNull(),
    toPath: text('to_path').notNull(),
    statusCode: integer('status_code').notNull().default(301),
    enabled: boolean('enabled').notNull().default(true),
  },
  (table) => [uniqueIndex('redirects_from_path_idx').on(table.fromPath)]
);
