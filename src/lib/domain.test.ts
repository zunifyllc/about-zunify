import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEcosystemStats,
  filterAndSortProducts,
  generateRssXml,
  generateSitemapXml,
  hasPermission,
  normalizeSlug,
  sanitizeRichHtml,
  searchPublicCatalog,
  validateLifecycleTransition,
  validatePublicHttpUrl,
} from './domain';
import { createInitialSeedData } from '../shared/seedData';

test('seed inventory contains exactly 50 approved Zunify products across 5 categories', () => {
  const seed = createInitialSeedData();
  assert.equal(seed.products.length, 50);
  assert.equal(seed.categories.length, 5);

  const uniqueSlugs = new Set(seed.products.map((p) => p.slug));
  assert.equal(uniqueSlugs.size, 50);

  for (const cat of seed.categories) {
    const count = seed.products.filter((p) => p.categorySlug === cat.slug).length;
    assert.equal(count, 10, `Category ${cat.slug} should have exactly 10 seeded products`);
  }

  // Verify no fabricated URLs or launch dates on initial unverified Coming Soon products
  for (const product of seed.products) {
    assert.equal(product.lifecycleStatus, 'Coming Soon');
    assert.equal(product.officialUrl, null);
    assert.equal(product.launchDateConfirmed, false);
  }
});

test('lifecycle transition to Live requires a verified public HTTP(S) URL', () => {
  const blocked = validateLifecycleTransition(
    { lifecycleStatus: 'Coming Soon', officialUrl: null },
    'Live',
    null
  );
  assert.equal(blocked.allowed, false);

  const ssrfBlocked = validateLifecycleTransition(
    { lifecycleStatus: 'Coming Soon', officialUrl: null },
    'Live',
    'http://127.0.0.1:8080/internal'
  );
  assert.equal(ssrfBlocked.allowed, false);

  const allowed = validateLifecycleTransition(
    { lifecycleStatus: 'Coming Soon', officialUrl: null },
    'Live',
    'https://pdf.zunify.site'
  );
  assert.equal(allowed.allowed, true);
});

test('validatePublicHttpUrl blocks javascript:, data:, and private IP ranges', () => {
  assert.equal(validatePublicHttpUrl('javascript:alert(1)').valid, false);
  assert.equal(validatePublicHttpUrl('data:text/html,<script>alert(1)</script>').valid, false);
  assert.equal(validatePublicHttpUrl('http://169.254.169.254/latest/meta-data/').valid, false);
  assert.equal(validatePublicHttpUrl('https://about.zunify.site').valid, true);
});

test('filtering and sorting products respects category, search, status, and alphabetical ordering', () => {
  const seed = createInitialSeedData();
  const pdfProducts = filterAndSortProducts(seed.products, {
    category: 'pdf-documents',
    sort: 'alpha-asc',
  });
  assert.equal(pdfProducts.length, 10);
  assert.ok(pdfProducts[0].name.localeCompare(pdfProducts[1].name) <= 0);

  const searchRes = filterAndSortProducts(seed.products, { search: 'RemoveBG' });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].name, 'ZunifyRemoveBG');

  const availableRes = filterAndSortProducts(seed.products, { status: 'available' });
  assert.equal(availableRes.length, 0);
});

test('public search never exposes Draft or Private products or articles', () => {
  const seed = createInitialSeedData();
  seed.products[0].publishingStatus = 'Draft';
  seed.products[0].name = 'SecretInternalToolXYZ';

  const results = searchPublicCatalog('SecretInternalToolXYZ', {
    products: seed.products,
    categories: seed.categories,
    articles: seed.articles,
    innovation: seed.innovation,
    commitments: seed.commitments,
    pages: seed.pages,
  });
  assert.equal(results.length, 0);
});

test('RBAC permission matrix enforces least privilege across roles', () => {
  assert.equal(hasPermission('Super Admin', 'users:manage'), true);
  assert.equal(hasPermission('Viewer', 'products:write'), false);
  assert.equal(hasPermission('Viewer', 'products:read'), true);
  assert.equal(hasPermission('Editor', 'news:publish'), true);
  assert.equal(hasPermission('Editor', 'products:delete'), false);
  assert.equal(hasPermission('Media Manager', 'media:write'), true);
  assert.equal(hasPermission('Media Manager', 'seo:write'), false);
});

test('sitemap and RSS generation exclude drafts and admin paths', () => {
  const seed = createInitialSeedData();
  const sitemap = generateSitemapXml('https://about.zunify.site', {
    products: seed.products,
    categories: seed.categories,
    articles: seed.articles,
    commitments: seed.commitments,
  });
  assert.ok(sitemap.includes('https://about.zunify.site/products/zunify-pdf'));
  assert.ok(!sitemap.includes('/admin'));
  assert.ok(!sitemap.includes('/sign-in'));

  const rss = generateRssXml('https://about.zunify.site', seed.articles);
  assert.ok(rss.includes('<rss version="2.0">'));
  assert.ok(rss.includes('About Zunify'));
});

test('sanitizeRichHtml strips script tags and inline event handlers', () => {
  const dirty = '<p onclick="alert(1)">Hello</p><script>evil()</script><a href="javascript:bad()">Link</a>';
  const clean = sanitizeRichHtml(dirty);
  assert.ok(!clean.includes('<script>'));
  assert.ok(!clean.includes('onclick'));
  assert.ok(!clean.includes('javascript:'));
  assert.ok(clean.includes('<p>Hello</p>'));
});

test('computeEcosystemStats derives strictly factual counts from database records', () => {
  const seed = createInitialSeedData();
  const stats = computeEcosystemStats({
    products: seed.products,
    categories: seed.categories,
    platforms: seed.platforms,
    articles: seed.articles,
    newsletterSubscribers: [],
    productSubscriptions: [],
    contactMessages: [],
    jobListings: [],
    jobApplications: [],
    mediaAssets: seed.mediaAssets,
  });
  assert.equal(stats.totalProducts, 50);
  assert.equal(stats.liveProducts, 0);
  assert.equal(stats.upcomingProducts, 50);
  assert.equal(stats.categoriesCount, 5);
  assert.equal(stats.supportedPlatformsCount, 9);
  assert.equal(normalizeSlug('  Zunify PDF Compress! '), 'zunify-pdf-compress');
});
