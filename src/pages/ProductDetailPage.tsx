import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Download,
  Share2,
} from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ProductHeroArtwork, ProductIcon } from '../components/ProductIcon';
import { NotifyMeModal } from '../components/NotifyMeModal';
import { isAvailableNowProduct } from '../lib/domain';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, categories, platforms, articles } = useZunify();
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const category = useMemo(
    () => (product ? categories.find((c) => c.slug === product.categorySlug) : undefined),
    [categories, product]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const explicitlyRelated = products.filter((p) => product.relatedSlugs.includes(p.slug));
    if (explicitlyRelated.length > 0) return explicitlyRelated;
    return products
      .filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug)
      .slice(0, 3);
  }, [products, product]);

  const relatedArticles = useMemo(
    () => (product ? articles.filter((a) => a.relatedProductSlugs.includes(product.slug)) : []),
    [articles, product]
  );

  const availableRelated = useMemo(
    () => products.filter((p) => p.slug !== slug && isAvailableNowProduct(p)).slice(0, 3),
    [products, slug]
  );

  const platformNameBySlug = useMemo(
    () => new Map(platforms.map((p) => [p.slug, p.name])),
    [platforms]
  );

  useDocumentMeta({
    title: product ? product.seoTitle : 'Product Not Found — About Zunify',
    description: product
      ? product.seoDescription
      : 'The requested Zunify product page could not be located.',
    canonicalPath: product ? `/products/${product.slug}` : '/products',
    jsonLd: product
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: product.name,
          applicationCategory: category?.name ?? 'UtilitiesApplication',
          description: product.shortDescription,
          url: `https://about.zunify.site/products/${product.slug}`,
          publisher: {
            '@type': 'Organization',
            name: 'Zunify LLC',
          },
        }
      : null,
  });

  if (!product) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#202124]">Product not found</h1>
        <p className="mt-3 text-base text-[#5F6368]">
          The product you requested may have moved or is not publicly listed.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all products</span>
        </Link>
      </div>
    );
  }

  const isLive = product.lifecycleStatus === 'Live' && Boolean(product.officialUrl);
  const availableFeatures = product.features.filter((f) => f.isAvailable);
  const plannedFeatures = product.features.filter((f) => !f.isAvailable);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Ignore clipboard permission errors in sandboxed iframes
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#5F6368] mb-8 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#1A73E8]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/products" className="hover:text-[#1A73E8]">
          Products
        </Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/products/category/${category.slug}`} className="hover:text-[#1A73E8]">
              {category.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-[#202124]">{product.name}</span>
      </nav>

      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-4">
            <ProductIcon
              iconKey={product.iconKey}
              accentColor={product.accentColor}
              secondaryColor={product.secondaryColor}
              name={product.name}
              size="lg"
            />
            <div>
              <div className="flex items-center gap-2 text-xs text-[#5F6368]">
                <span>{category?.name ?? product.categorySlug}</span>
                <span aria-hidden="true">·</span>
                <span className={isLive ? 'text-[#188038] font-semibold' : 'font-medium'}>
                  {isLive ? 'Available Now' : product.lifecycleStatus}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#202124] mt-1">
                {product.name}
              </h1>
            </div>
          </div>

          <p className="mt-6 text-xl text-[#202124] font-medium leading-snug">{product.tagline}</p>
          <p className="mt-4 text-base text-[#5F6368] leading-relaxed">
            {product.shortDescription}
          </p>

          {product.launchDateConfirmed && product.expectedLaunchDate && !isLive && (
            <p className="mt-4 text-sm text-[#1A73E8] font-medium">
              Approved target launch date: {product.expectedLaunchDate}
            </p>
          )}

          {/* Primary Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {isLive && product.officialUrl ? (
              <a
                href={product.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] transition-colors"
              >
                <span>Visit {product.name}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setNotifyOpen(true)}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] transition-colors"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span>Notify me at launch</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:bg-[#F8F9FA] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#188038]" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>Share product</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <ProductHeroArtwork product={product} />
        </div>
      </div>

      {/* Overview & Specs Grid */}
      <div className="mt-16 pt-12 border-t border-[#DADCE0] grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          {/* Detailed Overview */}
          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#202124]">
              Overview
            </h2>
            <p className="mt-4 text-base text-[#3C4043] leading-relaxed">{product.overview}</p>
          </section>

          {/* Currently Available Features (Only if Live / marked available) */}
          {availableFeatures.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124]">
                Available capabilities
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {availableFeatures.map((feat) => (
                  <div key={feat.id} className="p-5 rounded-2xl border border-[#DADCE0] bg-white">
                    <h3 className="font-display text-base font-semibold text-[#202124]">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5F6368] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Planned Features (Clearly distinguished) */}
          {plannedFeatures.length > 0 && (
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[#202124]">
                  Planned capabilities
                </h2>
                <span className="text-xs text-[#5F6368]">
                  Subject to refinement prior to official release
                </span>
              </div>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {plannedFeatures.map((feat) => (
                  <div key={feat.id} className="p-5 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0]">
                    <h3 className="font-display text-base font-semibold text-[#202124]">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5F6368] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Benefits */}
          {product.benefits.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124]">Key benefits</h2>
              <ul className="mt-5 space-y-3">
                {product.benefits.map((benefit, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-base text-[#3C4043] leading-relaxed"
                  >
                    <span className="font-mono text-xs text-[#1A73E8] mt-1.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Downloads (Only if genuinely configured) */}
          {isLive && product.downloads.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124]">
                Official downloads &amp; store links
              </h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {product.downloads.map((dl) => (
                  <a
                    key={dl.id}
                    href={dl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#DADCE0] bg-white text-sm font-medium text-[#202124] hover:border-[#1A73E8] hover:text-[#1A73E8]"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {dl.label} {dl.version ? `(${dl.version})` : ''}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Release History */}
          {product.releases.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124]">
                Release history
              </h2>
              <div className="mt-5 divide-y divide-[#DADCE0] border-y border-[#DADCE0]">
                {product.releases.map((rel) => (
                  <div key={rel.id} className="py-4">
                    <div className="flex items-center justify-between text-xs text-[#5F6368]">
                      <span className="font-mono font-medium text-[#202124]">{rel.version}</span>
                      <span>{new Date(rel.releasedAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold text-[#202124]">
                      {rel.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#5F6368]">{rel.notes}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQs */}
          {product.faqs.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124]">
                Frequently asked questions
              </h2>
              <div className="mt-5 divide-y divide-[#DADCE0] border-y border-[#DADCE0]">
                {product.faqs.map((faq) => {
                  const isOpen = openFaq === faq.id;
                  return (
                    <div key={faq.id} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                        className="w-full flex items-center justify-between gap-4 text-left"
                      >
                        <span className="font-display text-base font-medium text-[#202124]">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#5F6368] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm text-[#5F6368] leading-relaxed">{faq.answer}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Technical Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl border border-[#DADCE0] bg-[#F8F9FA] p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#5F6368]">Lifecycle status</p>
              <p
                className={`mt-1 font-display text-base font-semibold ${
                  isLive ? 'text-[#188038]' : 'text-[#202124]'
                }`}
              >
                {isLive ? 'Available Now (Live)' : product.lifecycleStatus}
              </p>
            </div>

            <div className="pt-4 border-t border-[#DADCE0]">
              <p className="text-xs font-semibold text-[#5F6368]">
                {isLive ? 'Supported platforms' : 'Target platforms'}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#202124]">
                {product.platforms.map((pl) => (
                  <li key={pl}>{platformNameBySlug.get(pl) ?? pl}</li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#DADCE0]">
              <p className="text-xs font-semibold text-[#5F6368]">Intended audience</p>
              <p className="mt-1.5 text-sm text-[#202124] leading-relaxed">
                {product.intendedAudience.join(' · ')}
              </p>
            </div>

            <div className="pt-4 border-t border-[#DADCE0]">
              <p className="text-xs font-semibold text-[#5F6368]">System requirements</p>
              <p className="mt-1.5 text-sm text-[#5F6368] leading-relaxed">
                {product.systemRequirements}
              </p>
            </div>

            <div className="pt-4 border-t border-[#DADCE0] flex flex-col gap-2 text-sm">
              <Link to="/support" className="text-[#1A73E8] hover:underline">
                Product support &amp; help
              </Link>
              <Link to="/privacy" className="text-[#5F6368] hover:text-[#1A73E8]">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-[#5F6368] hover:text-[#1A73E8]">
                Terms of Service
              </Link>
            </div>
          </div>

          {!isLive && availableRelated.length > 0 && (
            <div className="rounded-3xl border border-[#DADCE0] bg-white p-6">
              <h3 className="font-display text-base font-semibold text-[#202124]">
                Available now from Zunify
              </h3>
              <ul className="mt-4 space-y-3">
                {availableRelated.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/products/${item.slug}`}
                      className="flex items-center gap-3 group"
                    >
                      <ProductIcon
                        iconKey={item.iconKey}
                        accentColor={item.accentColor}
                        secondaryColor={item.secondaryColor}
                        name={item.name}
                        size="sm"
                      />
                      <span className="text-sm font-medium text-[#202124] group-hover:text-[#1A73E8]">
                        {item.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Related Newsroom Updates */}
      {relatedArticles.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#DADCE0]">
          <h2 className="font-display text-2xl font-semibold text-[#202124] mb-6">
            Related updates from Zunify
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedArticles.map((art) => (
              <Link
                key={art.id}
                to={`/news/${art.slug}`}
                className="group p-6 rounded-2xl border border-[#DADCE0] hover:border-[#1A73E8]/50 transition-colors"
              >
                <p className="text-xs text-[#5F6368]">
                  {art.categoryName} · {art.readingTimeMinutes} min read
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#202124] group-hover:text-[#1A73E8]">
                  {art.title}
                </h3>
                <p className="mt-2 text-sm text-[#5F6368] line-clamp-2">{art.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#DADCE0]">
          <h2 className="font-display text-2xl font-semibold text-[#202124] mb-6">
            Related products in {category?.name ?? 'Zunify'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                to={`/products/${rel.slug}`}
                className="group p-6 rounded-3xl border border-[#DADCE0] bg-white hover:border-[#1A73E8]/50 transition-colors"
              >
                <ProductIcon
                  iconKey={rel.iconKey}
                  accentColor={rel.accentColor}
                  secondaryColor={rel.secondaryColor}
                  name={rel.name}
                  size="md"
                />
                <h3 className="mt-4 font-display text-lg font-semibold text-[#202124] group-hover:text-[#1A73E8]">
                  {rel.name}
                </h3>
                <p className="mt-1.5 text-sm text-[#5F6368] line-clamp-2">{rel.shortDescription}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <NotifyMeModal product={notifyOpen ? product : null} onClose={() => setNotifyOpen(false)} />
    </div>
  );
};
