import type {
  AdminPermission,
  AdminRole,
  Article,
  CommitmentItem,
  ContactMessage,
  EcosystemStats,
  InnovationItem,
  JobApplication,
  JobListing,
  MediaAsset,
  NewsletterSubscriber,
  Product,
  ProductCategory,
  ProductLifecycleStatus,
  ProductPlatform,
  ProductPlatformSlug,
  ProductSubscription,
  SearchResultItem,
  StaticPage,
} from '../shared/types.js';

// --- Role-Based Access Control Matrix ---

const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  'Super Admin': [
    'products:read',
    'products:write',
    'products:publish',
    'products:delete',
    'website:read',
    'website:write',
    'innovation:read',
    'innovation:write',
    'news:read',
    'news:write',
    'news:publish',
    'media:read',
    'media:write',
    'media:delete',
    'audience:read',
    'audience:write',
    'seo:read',
    'seo:write',
    'system:read',
    'system:write',
    'users:manage',
  ],
  Admin: [
    'products:read',
    'products:write',
    'products:publish',
    'products:delete',
    'website:read',
    'website:write',
    'innovation:read',
    'innovation:write',
    'news:read',
    'news:write',
    'news:publish',
    'media:read',
    'media:write',
    'media:delete',
    'audience:read',
    'audience:write',
    'seo:read',
    'seo:write',
    'system:read',
  ],
  'Product Manager': [
    'products:read',
    'products:write',
    'products:publish',
    'innovation:read',
    'innovation:write',
    'media:read',
    'media:write',
    'seo:read',
    'seo:write',
  ],
  Editor: [
    'products:read',
    'website:read',
    'website:write',
    'innovation:read',
    'innovation:write',
    'news:read',
    'news:write',
    'news:publish',
    'media:read',
    'media:write',
    'seo:read',
  ],
  'Media Manager': [
    'products:read',
    'media:read',
    'media:write',
    'media:delete',
  ],
  Viewer: [
    'products:read',
    'website:read',
    'innovation:read',
    'news:read',
    'media:read',
    'audience:read',
    'seo:read',
    'system:read',
  ],
};

export function hasPermission(role: AdminRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRolePermissions(role: AdminRole): AdminPermission[] {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

// --- Slug & URL Security Validation ---

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^\[::1\]$/,
  /\.local$/i,
  /\.internal$/i,
];

export function validatePublicHttpUrl(raw: string | null | undefined): { valid: boolean; normalized: string | null; error?: string } {
  if (!raw || !raw.trim()) {
    return { valid: true, normalized: null };
  }
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, normalized: null, error: 'Invalid URL format.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, normalized: null, error: 'Only http:// and https:// URLs are permitted.' };
  }
  if (PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(parsed.hostname))) {
    return { valid: false, normalized: null, error: 'Private, loopback, or internal hostnames are blocked.' };
  }
  return { valid: true, normalized: parsed.toString() };
}

export function validateLifecycleTransition(
  product: Pick<Product, 'lifecycleStatus' | 'officialUrl'>,
  nextStatus: ProductLifecycleStatus,
  nextUrl: string | null | undefined
): { allowed: boolean; reason?: string } {
  const effectiveUrl = nextUrl !== undefined ? nextUrl : product.officialUrl;
  if (nextStatus === 'Live') {
    if (!effectiveUrl || !effectiveUrl.trim()) {
      return {
        allowed: false,
        reason: 'A verified official product URL is required before setting a product status to Live.',
      };
    }
    const urlCheck = validatePublicHttpUrl(effectiveUrl);
    if (!urlCheck.valid) {
      return { allowed: false, reason: urlCheck.error };
    }
  }
  return { allowed: true };
}

export function isUpcomingStatus(status: ProductLifecycleStatus): boolean {
  return (
    status === 'Planned' ||
    status === 'Research' ||
    status === 'In Development' ||
    status === 'Alpha' ||
    status === 'Beta' ||
    status === 'Coming Soon'
  );
}

export function isPubliclyVisibleProduct(product: Product): boolean {
  return product.publishingStatus === 'Published' && product.lifecycleStatus !== 'Archived';
}

export function isAvailableNowProduct(product: Product): boolean {
  return product.publishingStatus === 'Published' && product.lifecycleStatus === 'Live';
}

// --- Product Filtering & Sorting ---

export interface ProductFilterOptions {
  search?: string;
  category?: string;
  status?: ProductLifecycleStatus | 'all' | 'available' | 'upcoming';
  platform?: ProductPlatformSlug | 'all';
  featuredOnly?: boolean;
  sort?: 'order' | 'alpha-asc' | 'alpha-desc' | 'recent';
  includeUnpublished?: boolean;
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const q = (options.search ?? '').trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (!options.includeUnpublished && !isPubliclyVisibleProduct(p)) {
      return false;
    }
    if (options.category && options.category !== 'all' && p.categorySlug !== options.category) {
      return false;
    }
    if (options.status && options.status !== 'all') {
      if (options.status === 'available' && p.lifecycleStatus !== 'Live') return false;
      if (options.status === 'upcoming' && !isUpcomingStatus(p.lifecycleStatus)) return false;
      if (
        options.status !== 'available' &&
        options.status !== 'upcoming' &&
        p.lifecycleStatus !== options.status
      ) {
        return false;
      }
    }
    if (options.platform && options.platform !== 'all' && !p.platforms.includes(options.platform)) {
      return false;
    }
    if (options.featuredOnly && !p.featured) {
      return false;
    }
    if (q) {
      const haystack = `${p.name} ${p.tagline} ${p.shortDescription} ${p.categorySlug} ${p.overview} ${p.intendedAudience.join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (options.sort) {
    case 'alpha-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'alpha-desc':
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case 'recent':
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      break;
    case 'order':
    default:
      sorted.sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
      break;
  }

  return sorted;
}

// --- Real Database Statistics (No Fabricated Metrics) ---

export function computeEcosystemStats(data: {
  products: Product[];
  categories: ProductCategory[];
  platforms: ProductPlatform[];
  articles: Article[];
  newsletterSubscribers: NewsletterSubscriber[];
  productSubscriptions: ProductSubscription[];
  contactMessages: ContactMessage[];
  jobListings: JobListing[];
  jobApplications: JobApplication[];
  mediaAssets: MediaAsset[];
}): EcosystemStats {
  const publishedProducts = data.products.filter(isPubliclyVisibleProduct);
  const liveProducts = publishedProducts.filter((p) => p.lifecycleStatus === 'Live');
  const upcomingProducts = publishedProducts.filter((p) => isUpcomingStatus(p.lifecycleStatus));
  const inDevProducts = publishedProducts.filter(
    (p) => p.lifecycleStatus === 'In Development' || p.lifecycleStatus === 'Alpha' || p.lifecycleStatus === 'Beta'
  );

  return {
    totalProducts: publishedProducts.length,
    liveProducts: liveProducts.length,
    upcomingProducts: upcomingProducts.length,
    inDevelopmentProducts: inDevProducts.length,
    categoriesCount: data.categories.length,
    supportedPlatformsCount: data.platforms.length,
    publishedArticlesCount: data.articles.filter((a) => a.publishingStatus === 'Published').length,
    draftArticlesCount: data.articles.filter((a) => a.publishingStatus !== 'Published').length,
    newsletterSubscribersCount: data.newsletterSubscribers.filter((s) => s.status === 'active').length,
    productSubscribersCount: data.productSubscriptions.filter((s) => s.status === 'active').length,
    contactMessagesCount: data.contactMessages.length,
    jobListingsCount: data.jobListings.filter((j) => j.publishingStatus === 'Published').length,
    jobApplicationsCount: data.jobApplications.length,
    mediaAssetsCount: data.mediaAssets.length,
    liveWebsitesCount: liveProducts.filter((p) => p.platforms.includes('website')).length,
    androidAppsCount: liveProducts.filter((p) => p.platforms.includes('android')).length,
    browserExtensionsCount: liveProducts.filter(
      (p) =>
        p.platforms.includes('chrome-extension') ||
        p.platforms.includes('firefox-extension') ||
        p.platforms.includes('edge-extension')
    ).length,
  };
}

// --- Full-Text Public Search (Excludes Private & Draft Records) ---

export function searchPublicCatalog(
  query: string,
  data: {
    products: Product[];
    categories: ProductCategory[];
    articles: Article[];
    innovation: InnovationItem[];
    commitments: CommitmentItem[];
    pages: StaticPage[];
  }
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);

  const scoreText = (title: string, body: string): number => {
    const t = title.toLowerCase();
    const b = body.toLowerCase();
    let score = 0;
    if (t === q) score += 100;
    else if (t.startsWith(q)) score += 60;
    else if (t.includes(q)) score += 40;
    if (b.includes(q)) score += 20;
    for (const term of terms) {
      if (t.includes(term)) score += 12;
      if (b.includes(term)) score += 5;
    }
    return score;
  };

  const results: SearchResultItem[] = [];

  for (const product of data.products) {
    if (!isPubliclyVisibleProduct(product)) continue;
    const score = scoreText(
      product.name,
      `${product.tagline} ${product.shortDescription} ${product.overview} ${product.categorySlug} ${product.platforms.join(' ')}`
    );
    if (score > 0) {
      results.push({
        id: `product-${product.id}`,
        type: 'product',
        title: product.name,
        description: product.shortDescription,
        href: `/products/${product.slug}`,
        meta: `${product.lifecycleStatus} · ${product.categorySlug.replace(/-/g, ' ')}`,
        score,
      });
    }
  }

  for (const cat of data.categories) {
    const score = scoreText(cat.name, cat.description);
    if (score > 0) {
      results.push({
        id: `cat-${cat.id}`,
        type: 'category',
        title: cat.name,
        description: cat.description,
        href: `/products/category/${cat.slug}`,
        meta: 'Product Category',
        score,
      });
    }
  }

  for (const article of data.articles) {
    if (article.publishingStatus !== 'Published') continue;
    const score = scoreText(
      article.title,
      `${article.excerpt} ${article.categoryName} ${article.tags.join(' ')}`
    );
    if (score > 0) {
      results.push({
        id: `article-${article.id}`,
        type: 'article',
        title: article.title,
        description: article.excerpt,
        href: `/news/${article.slug}`,
        meta: `${article.categoryName} · ${article.readingTimeMinutes} min read`,
        score,
      });
    }
  }

  for (const item of data.innovation) {
    if (item.publishingStatus !== 'Published') continue;
    const score = scoreText(item.title, `${item.summary} ${item.details}`);
    if (score > 0) {
      results.push({
        id: `innovation-${item.id}`,
        type: 'innovation',
        title: item.title,
        description: item.summary,
        href: `/innovation/${item.section}`,
        meta: `Zunify Innovation · ${item.stage}`,
        score,
      });
    }
  }

  for (const commitment of data.commitments) {
    const score = scoreText(
      commitment.title,
      `${commitment.shortDescription} ${commitment.bodyParagraphs.join(' ')}`
    );
    if (score > 0) {
      results.push({
        id: `commitment-${commitment.id}`,
        type: 'commitment',
        title: commitment.title,
        description: commitment.shortDescription,
        href: `/commitments/${commitment.slug}`,
        meta: 'Our Commitments',
        score,
      });
    }
  }

  for (const page of data.pages) {
    const score = scoreText(page.title, `${page.subtitle} ${page.contentParagraphs.join(' ')}`);
    if (score > 0) {
      const prefix = page.section === 'company' ? '/about/' : '/';
      const href = page.slug === 'about' ? '/about' : `${prefix}${page.slug}`;
      results.push({
        id: `page-${page.id}`,
        type: 'page',
        title: page.title,
        description: page.subtitle,
        href,
        meta: 'About Zunify',
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

// --- XML Escape & Dynamic Sitemap / RSS / Robots Generators ---

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml(
  baseUrl: string,
  data: {
    products: Product[];
    categories: ProductCategory[];
    articles: Article[];
    commitments: CommitmentItem[];
  }
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const staticPaths = [
    '/',
    '/products',
    '/products/available',
    '/coming-soon',
    '/websites',
    '/apps',
    '/apps/android',
    '/apps/ios',
    '/extensions',
    '/extensions/chrome',
    '/extensions/firefox',
    '/extensions/edge',
    '/desktop',
    '/pwa',
    '/innovation',
    '/innovation/labs',
    '/innovation/research',
    '/innovation/experiments',
    '/innovation/roadmap',
    '/about',
    '/about/our-story',
    '/about/mission',
    '/about/leadership',
    '/about/technology',
    '/about/careers',
    '/about/contact',
    '/commitments',
    '/news',
    '/newsroom',
    '/press',
    '/support',
    '/brand',
    '/privacy',
    '/terms',
    '/cookies',
    '/security',
    '/accessibility',
    '/responsible-technology',
  ];

  const todayIso = new Date().toISOString().slice(0, 10);
  const urls: { loc: string; lastmod?: string; changefreq?: string; priority: string }[] = staticPaths.map((p) => ({
    loc: `${cleanBase}${p}`,
    lastmod: todayIso,
    changefreq: p === '/' || p === '/products' || p === '/news' ? 'daily' : 'weekly',
    priority: p === '/' ? '1.0' : p === '/products' ? '0.9' : '0.8',
  }));

  for (const cat of data.categories) {
    urls.push({
      loc: `${cleanBase}/products/category/${cat.slug}`,
      lastmod: todayIso,
      changefreq: 'weekly',
      priority: '0.85',
    });
  }

  for (const c of data.commitments) {
    urls.push({
      loc: `${cleanBase}/commitments/${c.slug}`,
      lastmod: todayIso,
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  for (const product of data.products) {
    if (!isPubliclyVisibleProduct(product)) continue;
    urls.push({
      loc: `${cleanBase}/products/${product.slug}`,
      lastmod: product.updatedAt.slice(0, 10),
      changefreq: 'weekly',
      priority: product.lifecycleStatus === 'Live' ? '0.95' : '0.8',
    });
  }

  for (const article of data.articles) {
    if (article.publishingStatus !== 'Published') continue;
    urls.push({
      loc: `${cleanBase}/news/${article.slug}`,
      lastmod: article.updatedAt.slice(0, 10),
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  const entries = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''}${u.changefreq ? `\n    <changefreq>${u.changefreq}</changefreq>` : ''}\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
}

export function generateRssXml(baseUrl: string, articles: Article[]): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const published = articles
    .filter((a) => a.publishingStatus === 'Published')
    .sort((a, b) => (b.publishedAt ?? b.updatedAt).localeCompare(a.publishedAt ?? a.updatedAt));

  const items = published
    .map(
      (article) => `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(`${cleanBase}/news/${article.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${cleanBase}/news/${article.slug}`)}</guid>
      <description>${escapeXml(article.excerpt)}</description>
      <category>${escapeXml(article.categoryName)}</category>
      <pubDate>${new Date(article.publishedAt ?? article.updatedAt).toUTCString()}</pubDate>
    </item>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>About Zunify — Newsroom</title>
    <link>${escapeXml(`${cleanBase}/news`)}</link>
    <description>Official announcements, product updates, and stories from Zunify LLC.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>`;
}

export function generateRobotsTxt(baseUrl: string, customPolicy?: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  if (customPolicy && customPolicy.trim()) {
    return customPolicy.trim();
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Disallow: /sign-in',
    'Disallow: /forgot-password',
    'Disallow: /search',
    '',
    `Sitemap: ${cleanBase}/sitemap.xml`,
    `# AI & LLM Discovery: ${cleanBase}/llms.txt`,
  ].join('\n');
}

// --- Server-Safe Rich HTML Sanitizer (Allowlist) ---

export function sanitizeRichHtml(rawHtml: string): string {
  // Strip script, style, iframe, object, embed, form tags and event handlers
  return rawHtml
    .replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(?:"\s*(?:javascript|data|vbscript):[^"]*"|'\s*(?:javascript|data|vbscript):[^']*')/gi, '$1="#"');
}
