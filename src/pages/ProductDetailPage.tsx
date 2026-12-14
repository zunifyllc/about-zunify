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
import { ProductIcon } from '../components/ProductIcon';
import { NotifyMeModal } from '../components/NotifyMeModal';
import { isAvailableNowProduct } from '../lib/domain';
import { getProductSeoProfile, isGenericSeoTitle } from '../shared/seoKeywords';

const SITE_ORIGIN = 'https://' + 'about.zunify.site';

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

  const seoProfile = useMemo(
    () =>
      product
        ? getProductSeoProfile(product.slug, product.name, product.shortDescription)
        : null,
    [product]
  );

  const resolvedSeoTitle = product
    ? isGenericSeoTitle(product.seoTitle, product.name) && seoProfile
      ? seoProfile.seoTitle
      : product.seoTitle
    : 'Product Not Found — About Zunify';

  const resolvedSeoDescription = product
    ? product.seoDescription && product.seoDescription !== product.shortDescription
      ? product.seoDescription
      : seoProfile?.seoDescription || product.shortDescription
    : 'The requested Zunify product page could not be located.';

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    const productUrl = `${SITE_ORIGIN}/products/${product.slug}`;
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'SoftwareApplication',
        name: product.name,
        applicationCategory: category?.name ?? 'UtilitiesApplication',
        operatingSystem: 'Web, Android, iOS, Desktop',
        description: resolvedSeoDescription,
        url: productUrl,
        image: `${SITE_ORIGIN}/assets/aistudio/Zunify_LLC_33bbaf8d.png`,
        keywords: seoProfile?.keywords.join(', '),
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Zunify LLC',
          url: SITE_ORIGIN,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'About Zunify', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_ORIGIN}/products` },
          ...(category
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: category.name,
                  item: `${SITE_ORIGIN}/products/category/${category.slug}`,
                },
                { '@type': 'ListItem', position: 4, name: product.name, item: productUrl },
              ]
            : [{ '@type': 'ListItem', position: 3, name: product.name, item: productUrl }]),
        ],
      },
    ];
    if (product.faqs.length > 0) {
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
    return { '@context': 'https://schema.org', '@graph': graph };
  }, [product, category, resolvedSeoDescription, seoProfile]);

  useDocumentMeta({
    title: resolvedSeoTitle,
    description: resolvedSeoDescription,
    canonicalPath: product ? `/products/${product.slug}` : '/products',
    keywords: seoProfile?.keywords,
    ogImage: `${SITE_ORIGIN}/assets/aistudio/Zunify_LLC_33bbaf8d.png`,
    jsonLd: productJsonLd,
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
            {product.slug === 'deepsocial' ? (
              <div className="w-20 h-20 rounded-2xl overflow-hidden ds-prism ds-green-glow shrink-0">
                <img src="/brand/deepsocial-logo.svg" alt="DeepSocial official logo" className="w-full h-full object-cover" />
              </div>
            ) : (
              <ProductIcon iconKey={product.iconKey} accentColor={product.accentColor} secondaryColor={product.secondaryColor} name={product.name} size="lg" />
            )}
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
          {product.slug === 'deepsocial' ? (
            <div className="relative">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-emerald-300/20 blur-3xl" />
              <div className="ds-screen relative rounded-[2rem] p-5 sm:p-7 text-white ds-float">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <img src="/brand/deepsocial-logo.svg" alt="" className="w-10 h-10 rounded-xl object-cover" />
                    <div><p className="font-semibold tracking-tight">DeepSocial</p><p className="text-[11px] text-emerald-100/65">A community for meaningful conversations</p></div>
                  </div>
                  <span className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1 text-[10px] text-emerald-200">LIVE PLATFORM</span>
                </div>
                <div className="grid grid-cols-[1fr_118px] gap-4 pt-5">
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4">
                      <div className="flex items-center gap-2"><div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-200 to-emerald-500"/><div><div className="h-2 w-20 rounded-full bg-white/75"/><div className="mt-1.5 h-1.5 w-12 rounded-full bg-white/25"/></div></div>
                      <div className="mt-4 space-y-2"><div className="h-2 w-full rounded-full bg-white/30"/><div className="h-2 w-[88%] rounded-full bg-white/20"/><div className="h-2 w-[64%] rounded-full bg-white/20"/></div>
                      <div className="mt-4 flex gap-2"><span className="rounded-full bg-emerald-300/15 px-3 py-1 text-[10px] text-emerald-100">Conversation</span><span className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-white/65">Community</span></div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[.05] p-4">
                      <div className="flex items-center justify-between"><span className="text-xs font-medium text-white/80">Your profile</span><span className="text-[10px] text-emerald-200">Editable</span></div>
                      <div className="mt-3 flex items-center gap-3"><div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-200 via-teal-400 to-emerald-700"/><div className="flex-1"><div className="h-2 w-24 rounded-full bg-white/55"/><div className="mt-2 h-1.5 w-16 rounded-full bg-white/20"/></div></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[.09] p-3"><p className="text-[10px] text-emerald-100/65">PROFILE</p><div className="mt-3 h-12 w-12 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-600"/><div className="mt-3 h-2 w-16 rounded-full bg-white/65"/><div className="mt-2 h-1.5 w-12 rounded-full bg-white/25"/></div>
                    <div className="rounded-2xl border border-white/10 bg-white/[.06] p-3"><p className="text-[10px] text-white/55">CREATOR TOOLS</p><div className="mt-3 space-y-2"><div className="h-7 rounded-lg bg-white/10"/><div className="h-7 rounded-lg bg-white/10"/><div className="h-7 rounded-lg bg-white/10"/></div></div>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[10px] text-white/45"><span>Designed for sharing and discovery</span><span className="text-emerald-200">deepsocial.zunify.site</span></div>
              </div>
              <p className="relative mt-3 text-center text-xs text-[#64756f]">A visual product preview — explore the live platform for the actual interface.</p>
            </div>
          ) : <div className="rounded-3xl border border-slate-200/60 bg-white/70 p-5 shadow-sm"><ProductIcon iconKey={product.iconKey} accentColor={product.accentColor} secondaryColor={product.secondaryColor} name={product.name} size="lg" /></div>}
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
            {product.slug === 'deepsocial' && (
              <div className="mt-10 space-y-10">
                <div className="ds-prism rounded-[2rem] p-6 sm:p-9">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                    <img src="/brand/deepsocial-logo.svg" alt="DeepSocial logo" className="w-28 h-28 rounded-3xl object-cover ds-green-glow" />
                    <div><p className="text-xs font-semibold tracking-[.2em] uppercase text-emerald-700">A Zunify product · Live</p><h3 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">A social space built around people and participation.</h3><p className="mt-3 text-sm leading-7 text-slate-600">DeepSocial brings profile expression, publishing and community participation together in one focused social experience.</p></div>
                  </div>
                </div>
                <section>
                  <p className="text-xs font-semibold tracking-[.18em] uppercase text-emerald-700">The experience</p>
                  <h3 className="mt-2 text-2xl font-semibold text-[#202124]">From personal identity to shared conversations</h3>
                  <p className="mt-3 text-base leading-7 text-[#5F6368]">A social platform is more than a timeline. It is the combination of identity, publishing, discovery and the systems that help a community participate responsibly. DeepSocial is designed around these connected layers: people shape their profiles, publish text updates, and take part in a shared community environment.</p>
                </section>
                <section>
                  <p className="text-xs font-semibold tracking-[.18em] uppercase text-emerald-700">Platform capabilities</p>
                  <h3 className="mt-2 text-2xl font-semibold text-[#202124]">The building blocks of DeepSocial</h3>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      ['Personal profiles','Manage profile information and personal presentation.'],
                      ['Profile biography','Write and update a bio that introduces you to the community.'],
                      ['Avatar and cover','Personalize the profile with avatar and cover imagery.'],
                      ['Text publishing','Create and publish text-based community posts.'],
                      ['Post management','Edit or delete your own published text posts.'],
                      ['Permission checks','Server-side authorization checks help enforce who can perform protected actions.'],
                      ['Administrative oversight','Admin workflows support management of official and community accounts.'],
                      ['Audit trail','Administrative actions are recorded through audit logs for accountability.'],
                    ].map(([title,description]) => <article key={title} className="ds-prism rounded-2xl p-5"><div className="mb-3 h-8 w-8 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center"><span className="text-sm">✦</span></div><h4 className="font-semibold text-slate-900">{title}</h4><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}
                  </div>
                </section>
                <section>
                  <p className="text-xs font-semibold tracking-[.18em] uppercase text-emerald-700">Built for responsible operation</p>
                  <h3 className="mt-2 text-2xl font-semibold text-[#202124]">A platform experience with management in mind</h3>
                  <p className="mt-3 text-base leading-7 text-[#5F6368]">Alongside the member-facing experience, DeepSocial includes administrative controls, server-side permission checks and audit logging. These foundations are important to operating a community product: actions need appropriate authorization, and administrative changes should be traceable.</p>
                </section>
                <section className="ds-screen rounded-[2rem] p-7 sm:p-9 text-white">
                  <p className="text-xs font-semibold tracking-[.2em] uppercase text-emerald-200">Explore DeepSocial</p>
                  <h3 className="mt-3 text-2xl sm:text-3xl font-semibold">See the platform in action.</h3>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">Visit the live DeepSocial experience to explore its current interface and community features directly.</p>
                  <a href="https://deepsocial.zunify.site/home" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-300 px-6 py-3 text-sm font-semibold text-emerald-950 hover:bg-emerald-200 transition-colors">Open DeepSocial <ArrowUpRight className="h-4 w-4"/></a>
                </section>
              </div>
            )}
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

      {/* Viral Share & Search Topics */}
      {seoProfile && (
        <section className="mt-14 pt-10 border-t border-[#DADCE0] flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-3xl bg-[#F8F9FA] border border-[#E8EAED]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#202124]">
                Share {product.name} with your network
              </h2>
              <p className="mt-1 text-sm text-[#5F6368]">{seoProfile.viralHook}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${seoProfile.viralHook} ${SITE_ORIGIN}/products/${product.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366] text-white text-xs font-medium hover:opacity-90 transition-opacity"
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(seoProfile.viralHook)}&url=${encodeURIComponent(`${SITE_ORIGIN}/products/${product.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#202124] text-white text-xs font-medium hover:opacity-90 transition-opacity"
              >
                Share on X
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${SITE_ORIGIN}/products/${product.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A66C2] text-white text-xs font-medium hover:opacity-90 transition-opacity"
              >
                LinkedIn
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DADCE0] bg-white text-[#202124] text-xs font-medium hover:bg-[#F1F3F4] transition-colors"
              >
                {copied ? 'Link Copied' : 'Copy Link'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5F6368] mr-1">Related topics:</span>
            {seoProfile.keywords.map((kw) => (
              <Link
                key={kw}
                to={`/search?q=${encodeURIComponent(kw)}`}
                className="px-3 py-1 rounded-full text-xs text-[#3C4043] bg-[#F1F3F4] hover:bg-[#E8F0FE] hover:text-[#1A73E8] transition-colors"
              >
                {kw}
              </Link>
            ))}
          </div>
        </section>
      )}

      <NotifyMeModal product={notifyOpen ? product : null} onClose={() => setNotifyOpen(false)} />
    </div>
  );
};
