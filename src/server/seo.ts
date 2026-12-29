import type { FullStoreSnapshot } from '../shared/seedData.js';
import {
  getCategorySeoProfile,
  getProductSeoProfile,
  isGenericSeoTitle,
  SITE_BRAND_KEYWORDS,
  STATIC_ROUTE_SEO,
} from '../shared/seoKeywords.js';
import { isPubliclyVisibleProduct } from '../lib/domain.js';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function toAbsoluteUrl(siteUrl: string, maybeRelative?: string | null): string {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  if (!maybeRelative || !maybeRelative.trim()) {
    return `${cleanBase}/assets/aistudio/Zunify_LLC_33bbaf8d.png`;
  }
  const trimmed = maybeRelative.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${cleanBase}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

interface ResolvedRouteSeo {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  ogType: string;
  ogImage: string;
  robots: string;
  jsonLdGraph: Record<string, unknown>[];
  noscriptHtml: string;
}

function resolveRouteSeo(
  reqPath: string,
  siteUrl: string,
  store: FullStoreSnapshot
): ResolvedRouteSeo {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  const pathname = (reqPath.split('?')[0] || '/').replace(/\/+$/, '') || '/';
  const defaultOgImage = toAbsoluteUrl(cleanBase, store.settings.logoUrl);

  const isNoIndex =
    pathname.startsWith('/admin') ||
    pathname === '/sign-in' ||
    pathname === '/forgot-password' ||
    pathname === '/search';

  const robots = isNoIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const canonicalUrl = pathname === '/' ? `${cleanBase}/` : `${cleanBase}${pathname}`;

  const orgSchema = {
    '@type': 'Organization',
    '@id': `${cleanBase}/#organization`,
    name: 'Zunify LLC',
    alternateName: 'About Zunify',
    url: cleanBase,
    email: 'zunifytechllc@gmail.com',
    logo: {
      '@type': 'ImageObject',
      url: defaultOgImage,
    },
    description:
      'Zunify LLC builds free, browser-first online tools across PDF, image, finance, video, and developer categories alongside DeepSocial and Zunify AI (Naira 1.1).',
  };

  // 1) Product Detail Route: /products/:slug
  const productMatch = pathname.match(/^\/products\/([^/]+)$/);
  if (productMatch && productMatch[1] !== 'available') {
    const slug = decodeURIComponent(productMatch[1]);
    const product = store.products.find((p) => p.slug === slug && isPubliclyVisibleProduct(p));
    if (product) {
      const category = store.categories.find((c) => c.slug === product.categorySlug);
      const profile = getProductSeoProfile(product.slug, product.name, product.shortDescription);
      const title = isGenericSeoTitle(product.seoTitle, product.name)
        ? profile.seoTitle
        : product.seoTitle;
      const description =
        product.seoDescription && product.seoDescription !== product.shortDescription
          ? product.seoDescription
          : profile.seoDescription;

      const breadcrumbSchema = {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'About Zunify', item: `${cleanBase}/` },
          { '@type': 'ListItem', position: 2, name: 'Products', item: `${cleanBase}/products` },
          ...(category
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: category.name,
                  item: `${cleanBase}/products/category/${category.slug}`,
                },
                { '@type': 'ListItem', position: 4, name: product.name, item: canonicalUrl },
              ]
            : [{ '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl }]),
        ],
      };

      const softwareSchema: Record<string, unknown> = {
        '@type': 'SoftwareApplication',
        name: product.name,
        alternateName: profile.keywords[0] || product.name,
        applicationCategory: category?.name ?? 'UtilitiesApplication',
        operatingSystem: 'Web, Android, iOS, Desktop',
        description,
        url: canonicalUrl,
        image: defaultOgImage,
        keywords: profile.keywords.join(', '),
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Zunify LLC',
          url: cleanBase,
        },
      };

      const graph: Record<string, unknown>[] = [orgSchema, breadcrumbSchema, softwareSchema];

      if (product.faqs && product.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: product.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }

      const relatedLinks = store.products
        .filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug && isPubliclyVisibleProduct(p))
        .slice(0, 6)
        .map((p) => `<li><a href="${cleanBase}/products/${escapeHtmlAttr(p.slug)}">${escapeHtmlText(p.name)}</a> — ${escapeHtmlText(p.shortDescription)}</li>`)
        .join('');

      const faqItems = (product.faqs || [])
        .map((f) => `<dt>${escapeHtmlText(f.question)}</dt><dd>${escapeHtmlText(f.answer)}</dd>`)
        .join('');

      const noscriptHtml = `<main><h1>${escapeHtmlText(product.name)} — ${escapeHtmlText(product.tagline)}</h1><p>${escapeHtmlText(description)}</p><p>${escapeHtmlText(product.overview)}</p>${faqItems ? `<section><h2>Frequently Asked Questions</h2><dl>${faqItems}</dl></section>` : ''}${relatedLinks ? `<section><h2>Related ${escapeHtmlText(category?.name ?? 'Zunify')} Tools</h2><ul>${relatedLinks}</ul></section>` : ''}<nav><a href="${cleanBase}/">About Zunify Home</a> | <a href="${cleanBase}/products">All 50+ Zunify Tools</a></nav></main>`;

      return {
        title,
        description,
        keywords: profile.keywords,
        canonicalUrl,
        ogType: 'website',
        ogImage: defaultOgImage,
        robots,
        jsonLdGraph: graph,
        noscriptHtml,
      };
    }
  }

  // 2) Category Directory Route: /products/category/:slug
  const catMatch = pathname.match(/^\/products\/category\/([^/]+)$/);
  if (catMatch) {
    const slug = decodeURIComponent(catMatch[1]);
    const category = store.categories.find((c) => c.slug === slug);
    if (category) {
      const profile = getCategorySeoProfile(category.slug, category.name, category.description);
      const catProducts = store.products.filter(
        (p) => p.categorySlug === category.slug && isPubliclyVisibleProduct(p)
      );

      const graph: Record<string, unknown>[] = [
        orgSchema,
        {
          '@type': 'CollectionPage',
          name: profile.seoTitle,
          description: profile.seoDescription,
          url: canonicalUrl,
        },
        {
          '@type': 'ItemList',
          name: `${category.name} — Zunify Tools`,
          numberOfItems: catProducts.length,
          itemListElement: catProducts.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.name,
            url: `${cleanBase}/products/${p.slug}`,
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'About Zunify', item: `${cleanBase}/` },
            { '@type': 'ListItem', position: 2, name: 'Products', item: `${cleanBase}/products` },
            { '@type': 'ListItem', position: 3, name: category.name, item: canonicalUrl },
          ],
        },
      ];

      const listHtml = catProducts
        .map((p) => `<li><a href="${cleanBase}/products/${escapeHtmlAttr(p.slug)}">${escapeHtmlText(p.name)}</a>: ${escapeHtmlText(p.shortDescription)}</li>`)
        .join('');

      return {
        title: profile.seoTitle,
        description: profile.seoDescription,
        keywords: profile.keywords,
        canonicalUrl,
        ogType: 'website',
        ogImage: defaultOgImage,
        robots,
        jsonLdGraph: graph,
        noscriptHtml: `<main><h1>${escapeHtmlText(category.name)} — Free Online Tools by Zunify</h1><p>${escapeHtmlText(profile.seoDescription)}</p><ul>${listHtml}</ul></main>`,
      };
    }
  }

  // 3) News Article Route: /news/:slug
  const newsMatch = pathname.match(/^\/news\/([^/]+)$/);
  if (newsMatch && newsMatch[1] !== 'category') {
    const slug = decodeURIComponent(newsMatch[1]);
    const article = store.articles.find(
      (a) => a.slug === slug && a.publishingStatus === 'Published'
    );
    if (article) {
      const title = article.seoTitle || `${article.title} — About Zunify Newsroom`;
      const description = article.seoDescription || article.excerpt;
      const articleImage = toAbsoluteUrl(cleanBase, article.featuredImage || store.settings.logoUrl);

      const graph: Record<string, unknown>[] = [
        orgSchema,
        {
          '@type': 'NewsArticle',
          headline: article.title,
          description,
          datePublished: article.publishedAt || article.updatedAt,
          dateModified: article.updatedAt,
          image: articleImage,
          author: { '@type': 'Organization', name: article.authorName || 'Zunify LLC' },
          publisher: {
            '@type': 'Organization',
            name: 'Zunify LLC',
            logo: { '@type': 'ImageObject', url: defaultOgImage },
          },
          mainEntityOfPage: canonicalUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'About Zunify', item: `${cleanBase}/` },
            { '@type': 'ListItem', position: 2, name: 'Newsroom', item: `${cleanBase}/news` },
            { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
          ],
        },
      ];

      return {
        title,
        description,
        keywords: [...(article.tags || []), 'Zunify Newsroom', 'About Zunify', 'Zunify LLC'],
        canonicalUrl,
        ogType: 'article',
        ogImage: articleImage,
        robots,
        jsonLdGraph: graph,
        noscriptHtml: `<main><article><h1>${escapeHtmlText(article.title)}</h1><p>${escapeHtmlText(description)}</p></article><nav><a href="${cleanBase}/news">All Zunify News</a></nav></main>`,
      };
    }
  }

  // 4) Homepage & Static Routes
  const staticSeo = STATIC_ROUTE_SEO[pathname];
  const staticPageRecord = store.pages.find((p) => `/${p.slug}` === pathname || `/about/${p.slug}` === pathname);

  const title =
    staticSeo?.seoTitle ||
    staticPageRecord?.seoTitle ||
    (pathname === '/'
      ? STATIC_ROUTE_SEO['/'].seoTitle
      : `${store.settings.siteName || 'About Zunify'} — Building Technology for Everyone`);

  const description =
    staticSeo?.seoDescription ||
    staticPageRecord?.seoDescription ||
    STATIC_ROUTE_SEO['/'].seoDescription;

  const keywords = staticSeo?.keywords || SITE_BRAND_KEYWORDS;

  const publicProducts = store.products.filter(isPubliclyVisibleProduct);
  const featuredList = publicProducts.slice(0, 12);

  const graph: Record<string, unknown>[] = [
    orgSchema,
    {
      '@type': 'WebSite',
      '@id': `${cleanBase}/#website`,
      name: 'About Zunify',
      url: cleanBase,
      publisher: { '@id': `${cleanBase}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${cleanBase}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  if (pathname === '/') {
    graph.push({
      '@type': 'ItemList',
      name: 'Zunify LLC 50+ Free Online Tools & Platforms',
      numberOfItems: publicProducts.length,
      itemListElement: featuredList.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.name,
        url: `${cleanBase}/products/${p.slug}`,
      })),
    });
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Are Zunify LLC online tools free to use without signup?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Core browser-based tools across ZunifyPDF, ZunifyImage, Zunify Passport, ZunifyResumes, Zunify Construct, ZunifyQR, and VidFetch are free to use with no mandatory signup and zero forced watermarks.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do Zunify browser utilities upload my files to a server?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Most Zunify tools process PDFs, images, passport photos, QR codes, resumes, and calculations locally inside your browser for maximum privacy, with optional encrypted cloud saves only when you explicitly choose them.',
          },
        },
        {
          '@type': 'Question',
          name: 'What products are live in the Zunify LLC ecosystem?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Live Zunify properties include ZunifyPDF, ZunifyImage, Zunify Passport, ZunifyResumes, Zunify Construct, ZunifyQR, VidFetch, DeepSocial, CyberCode, Naira Flux, Prime Time, Shop With Trust, CartHive, and Zunify News USA.',
          },
        },
      ],
    });
  } else {
    const cleanLabel = title.split('—')[0].split('|')[0].trim() || 'Page';
    const isCollection =
      pathname === '/products' ||
      pathname === '/products/available' ||
      pathname === '/coming-soon' ||
      pathname === '/news' ||
      pathname === '/newsroom';
    const pageType =
      pathname === '/about' || pathname === '/about/leadership'
        ? 'AboutPage'
        : pathname === '/contact'
          ? 'ContactPage'
          : isCollection
            ? 'CollectionPage'
            : 'WebPage';

    graph.push({
      '@type': pageType,
      name: title,
      description,
      url: canonicalUrl,
      isPartOf: { '@id': `${cleanBase}/#website` },
    });
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'About Zunify', item: `${cleanBase}/` },
        { '@type': 'ListItem', position: 2, name: cleanLabel, item: canonicalUrl },
      ],
    });

    if (pathname === '/products' || pathname === '/products/available' || pathname === '/coming-soon') {
      const scopedList =
        pathname === '/products/available'
          ? publicProducts.filter((p) => p.lifecycleStatus === 'Live' || p.lifecycleStatus === 'Beta')
          : pathname === '/coming-soon'
            ? publicProducts.filter((p) => p.lifecycleStatus === 'Coming Soon')
            : publicProducts;
      if (scopedList.length > 0) {
        graph.push({
          '@type': 'ItemList',
          name: cleanLabel,
          numberOfItems: scopedList.length,
          itemListElement: scopedList.slice(0, 25).map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.name,
            url: `${cleanBase}/products/${p.slug}`,
          })),
        });
      }
    }
  }

  const catLinks = store.categories
    .map((c) => `<li><a href="${cleanBase}/products/category/${escapeHtmlAttr(c.slug)}">${escapeHtmlText(c.name)}</a> — ${escapeHtmlText(c.description)}</li>`)
    .join('');

  const prodLinks = featuredList
    .map((p) => `<li><a href="${cleanBase}/products/${escapeHtmlAttr(p.slug)}">${escapeHtmlText(p.name)}</a> — ${escapeHtmlText(p.shortDescription)}</li>`)
    .join('');

  const noscriptHtml = `<main><h1>${escapeHtmlText(title)}</h1><p>${escapeHtmlText(description)}</p><section><h2>Product Categories</h2><ul>${catLinks}</ul></section><section><h2>Featured Zunify Tools</h2><ul>${prodLinks}</ul></section></main>`;

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    ogType: 'website',
    ogImage: defaultOgImage,
    robots,
    jsonLdGraph: graph,
    noscriptHtml,
  };
}

export function injectDynamicSeoHtml(
  html: string,
  reqPath: string,
  siteUrl: string,
  store: FullStoreSnapshot,
  gsvToken?: string | null
): string {
  const seo = resolveRouteSeo(reqPath, siteUrl, store);

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(seo.title)}</title>`);

  const replaceOrAppendMeta = (attr: 'name' | 'property', key: string, value: string) => {
    const escaped = escapeHtmlAttr(value);
    const regex = new RegExp(`<meta\\s+[^>]*${attr}="${key}"[^>]*\\/?>`, 'i');
    const tag = `<meta ${attr}="${key}" content="${escaped}" />`;
    if (regex.test(out)) {
      out = out.replace(regex, tag);
    } else {
      out = out.replace('</head>', `    ${tag}\n  </head>`);
    }
  };

  replaceOrAppendMeta('name', 'description', seo.description);
  replaceOrAppendMeta('name', 'keywords', seo.keywords.join(', '));
  replaceOrAppendMeta('name', 'robots', seo.robots);
  replaceOrAppendMeta('property', 'og:type', seo.ogType);
  replaceOrAppendMeta('property', 'og:title', seo.title);
  replaceOrAppendMeta('property', 'og:description', seo.description);
  replaceOrAppendMeta('property', 'og:url', seo.canonicalUrl);
  replaceOrAppendMeta('property', 'og:image', seo.ogImage);
  replaceOrAppendMeta('name', 'twitter:card', 'summary_large_image');
  replaceOrAppendMeta('name', 'twitter:title', seo.title);
  replaceOrAppendMeta('name', 'twitter:description', seo.description);
  replaceOrAppendMeta('name', 'twitter:image', seo.ogImage);

  if (/<link\s+rel="canonical"[^>]*\/?>/i.test(out)) {
    out = out.replace(
      /<link\s+rel="canonical"[^>]*\/?>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`
    );
  } else {
    out = out.replace(
      '</head>',
      `    <link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />\n  </head>`
    );
  }

  const verificationToken = gsvToken?.trim() || store.settings.googleSiteVerification?.trim();
  if (verificationToken && !out.includes('name="google-site-verification"')) {
    out = out.replace(
      '</head>',
      `    <meta name="google-site-verification" content="${escapeHtmlAttr(verificationToken)}" />\n  </head>`
    );
  }

  const ldJsonPayload = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': seo.jsonLdGraph,
  }).replace(/<\/script/gi, '<\\/script');

  out = out.replace(/\s*<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
  out = out.replace(
    '</head>',
    `    <script id="zunify-ssr-jsonld" type="application/ld+json">${ldJsonPayload}</script>\n  </head>`
  );

  const ecosystemHubHtml = '<section aria-label="Zunify LLC Ecosystem"><h2>Zunify LLC Live Web Properties</h2><nav><a href="https://pdf.zunify.site/">ZunifyPDF</a> | <a href="https://images.zunify.site/">ZunifyImage</a> | <a href="https://passport.zunify.site/">Zunify Passport</a> | <a href="https://resumes.zunify.site/">ZunifyResumes</a> | <a href="https://construct.zunify.site/">ZuniConstruct</a> | <a href="https://vidfetch.zunify.site/">VidFetch</a> | <a href="https://qr.zunify.site/">ZunifyQR</a> | <a href="https://cybercode.zunify.site/">CyberCode</a> | <a href="https://deepsocial.zunify.site/">DeepSocial</a> | <a href="https://nairaflux.zunify.site/">Naira Flux</a> | <a href="https://primetime.zunify.site/">Prime Time</a> | <a href="https://usanews.zunify.site/">Zunify News USA</a> | <a href="https://shopwithtrust.zunify.store/">Shop With Trust</a> | <a href="https://carthive.zunify.store/">CartHive</a> | <a href="https://lunasheen.zunify.store/">Lunasheen</a></nav></section>';
  out = out.replace(
    '<div id="root"></div>',
    `<div id="root">${seo.noscriptHtml}${ecosystemHubHtml}</div>`
  );

  return out;
}

export function generateLlmsTxt(siteUrl: string, store: FullStoreSnapshot): string {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  const publicProducts = store.products.filter(isPubliclyVisibleProduct);

  const lines: string[] = [
    '# About Zunify (Zunify LLC)',
    '',
    '> Official corporate website and 50+ free online tools ecosystem by Zunify LLC — featuring browser-first PDF, image, finance, video, and developer utilities alongside DeepSocial and Zunify AI (Naira 1.1).',
    '',
    '## Core Pages',
    `- Home: ${cleanBase}/`,
    `- All Products Directory: ${cleanBase}/products`,
    `- Available Live Products: ${cleanBase}/products/available`,
    `- 50-Tool Roadmap (Coming Soon): ${cleanBase}/coming-soon`,
    `- Innovation & Zunify AI Labs: ${cleanBase}/innovation`,
    `- Public Roadmap: ${cleanBase}/innovation/roadmap`,
    `- Newsroom: ${cleanBase}/news`,
    `- About Zunify LLC: ${cleanBase}/about`,
    `- Sitemap XML: ${cleanBase}/sitemap.xml`,
    `- RSS Feed: ${cleanBase}/feed.xml`,
    '',
    '## Categories',
    ...store.categories.map(
      (c) => `- ${c.name}: ${cleanBase}/products/category/${c.slug} — ${c.description}`
    ),
    '',
    '## Complete Product Catalog',
    ...publicProducts.map((p) => {
      const profile = getProductSeoProfile(p.slug, p.name, p.shortDescription);
      return `- ${p.name} [${p.lifecycleStatus}]: ${cleanBase}/products/${p.slug} — ${profile.seoDescription}`;
    }),
    '',
    '## Contact',
    `- Email: ${'zunifytechllc@gmail.com'}`,
    `- Website: ${cleanBase}`,
  ];

  return lines.join('\n');
}
