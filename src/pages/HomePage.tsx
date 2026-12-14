import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bell, CheckCircle2 } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EDITORIAL_IMAGES } from '../shared/seedData';
import type { Product } from '../shared/types';
import { isAvailableNowProduct, isUpcomingStatus } from '../lib/domain';
import { ProductIcon } from '../components/ProductIcon';
import { NotifyMeModal } from '../components/NotifyMeModal';

const EXISTING_PROJECT_SLUGS = ['deepsocial', 'zunify-ai'];
const EXISTING_PROJECT_CATEGORY_SLUGS = ['social-community', 'ai-assistants'];

const EVERYDAY_AUDIENCES = [
  {
    title: 'Students',
    description:
      'Format academic essays, merge study notes into tidy PDFs, check GPA targets, and practice touch-typing without ad clutter.',
    examples: 'ZunifyPDF · ZunifyGrade · ZunifyWords',
  },
  {
    title: 'Professionals',
    description:
      'Prepare polished resumes, compress attachments to fit email caps, calculate compensation, and record crisp screen walkthroughs.',
    examples: 'ZunifyResume · ZunifySalary · ZunifyScreen',
  },
  {
    title: 'Businesses',
    description:
      'Generate client invoices, optimize website imagery, estimate project materials, and create direct messaging links cleanly.',
    examples: 'ZunifyInvoice · ZunifyCompress · ZunifyLink',
  },
  {
    title: 'Developers',
    description:
      'Format JSON locally, generate cryptographic passwords, inspect metadata and Schema.org tags, and create favicon bundles.',
    examples: 'ZunifyDev · ZunifyPassword · ZunifySEO',
  },
  {
    title: 'Creators',
    description:
      'Design 16:9 thumbnails, remove image backgrounds, trim video clips, edit subtitles, and convert modern media formats.',
    examples: 'ZunifyThumbnail · ZunifyRemoveBG · ZunifySubtitle',
  },
  {
    title: 'Families',
    description:
      'Explore mortgage schedules, format passport photos for print, track milestones, and convert household measurements easily.',
    examples: 'ZunifyMortgage · ZunifyPassport · ZunifyUnits',
  },
  {
    title: 'Freelancers',
    description:
      'Send structured quotations, resize client assets accurately, sign everyday forms electronically, and estimate net earnings.',
    examples: 'ZunifyInvoice · ZunifyResize · ZunifySign',
  },
  {
    title: 'Everyday internet users',
    description:
      'Access calm, fast utilities for QR codes, unit conversions, voice memos, timers, and calculators right from any browser.',
    examples: 'ZunifyQR · ZunifyCalculator · ZunifyTime',
  },
];

export const HomePage: React.FC = () => {
  const {
    settings,
    homepageSections,
    categories,
    products,
    articles,
    commitments,
    innovation,
    stats,
  } = useZunify();

  useDocumentMeta({
    title: settings.defaultSeoTitle,
    description: settings.defaultSeoDescription,
    canonicalPath: '/',
  });

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(
    categories[0]?.slug || 'pdf-documents'
  );
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  // Newsletter form state
  const [nlEmail, setNlEmail] = useState('');
  const [nlName, setNlName] = useState('');
  const [nlConsent, setNlConsent] = useState(false);
  const [nlSubmitting, setNlSubmitting] = useState(false);
  const [nlError, setNlError] = useState<string | null>(null);
  const [nlSuccess, setNlSuccess] = useState<{ message: string; note?: string } | null>(null);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 6),
    [products]
  );

  const availableProducts = useMemo(
    () => products.filter(isAvailableNowProduct),
    [products]
  );

  const upcomingProducts = useMemo(
    () =>
      products
        .filter(
          (p) =>
            isUpcomingStatus(p.lifecycleStatus) &&
            !EXISTING_PROJECT_CATEGORY_SLUGS.includes(p.categorySlug)
        )
        .slice(0, 6),
    [products]
  );

  const existingProducts = useMemo(
    () => products.filter((p) => EXISTING_PROJECT_SLUGS.includes(p.slug)),
    [products]
  );

  const roadmapCategories = useMemo(
    () => categories.filter((category) => !EXISTING_PROJECT_CATEGORY_SLUGS.includes(category.slug)),
    [categories]
  );

  const activeCategoryProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.categorySlug === activeCategorySlug &&
          !EXISTING_PROJECT_CATEGORY_SLUGS.includes(p.categorySlug)
      ),
    [products, activeCategorySlug]
  );

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNlError(null);
    if (!nlEmail.trim()) {
      setNlError('Please enter your email address.');
      return;
    }
    if (!nlConsent) {
      setNlError('Please check the consent box to subscribe.');
      return;
    }
    setNlSubmitting(true);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: nlEmail.trim(),
          name: nlName.trim(),
          consent: true,
          source: 'homepage',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNlError(data.error || 'Could not save subscription.');
      } else {
        setNlSuccess({ message: data.message, note: data.emailDeliveryNote });
        setNlEmail('');
        setNlName('');
        setNlConsent(false);
      }
    } catch {
      setNlError('Network error while subscribing. Please try again.');
    } finally {
      setNlSubmitting(false);
    }
  };

  const renderSection = (sectionKey: string, title: string, subtitle: string) => {
    switch (sectionKey) {
      case 'hero':
        return (
          <section key="hero" className="pt-12 pb-16 sm:pt-20 sm:pb-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto text-center">
                <p className="text-sm font-medium text-[#1A73E8] mb-4">
                  {settings.secondaryTagline}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold tracking-tight text-[#202124] leading-[1.08]">
                  {title || settings.heroHeadline}
                </h1>
                <p className="mt-6 text-lg sm:text-xl text-[#5F6368] leading-relaxed max-w-2xl mx-auto">
                  <span>Our </span><span className="font-semibold text-[#4285F4]">mission</span><span> is to organize the world's </span><span className="font-semibold text-[#EA4335]">information</span><span> and make it </span><span className="font-semibold text-[#34A853]">universally accessible</span><span> and </span><span className="font-semibold text-[#F9AB00]">useful</span><span>.</span>
                </p>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1A73E8] text-white text-[15px] font-medium hover:bg-[#1557B0] transition-colors whitespace-nowrap"
                  >
                    <span>Explore our products</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#DADCE0] text-[#202124] text-[15px] font-medium hover:bg-[#F8F9FA] transition-colors whitespace-nowrap"
                  >
                    <span>Discover Zunify</span>
                  </Link>
                </div>
              </div>

              {/* Hero Editorial Visual */}
              <div className="mt-14 sm:mt-16 w-full mx-auto rounded-[28px] overflow-hidden border border-[#DADCE0] bg-[#F8F9FA] h-[230px] sm:h-[400px] lg:h-[540px]">
                <img
                  src={EDITORIAL_IMAGES.hero}
                  alt="Sunlit modern Zunify technology design studio with clean digital displays and optical glass prisms"
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </section>
        );

      case 'ecosystem':
        return (
          <section key="ecosystem" className="py-16 sm:py-24 border-t border-[#F1F3F4]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                  {title}
                </h2>
                <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  {
                    title: 'Explore Our Products',
                    desc: 'Browse the 50-tool roadmap alongside existing Zunify projects such as DeepSocial and Zunify AI.',
                    href: '/products',
                    image: EDITORIAL_IMAGES.products,
                    alt: 'Overhead minimalist desk with laptop, smartphone, and notebook',
                    cta: 'View product directory',
                  },
                  {
                    title: 'Innovation at Zunify',
                    desc: 'See how Zunify Labs engineers browser-first architecture, accessible interfaces, and privacy-conscious digital workflows.',
                    href: '/innovation',
                    image: EDITORIAL_IMAGES.innovation,
                    alt: 'Bright architectural Zunify research studio with natural light',
                    cta: 'Visit Zunify Labs',
                  },
                  {
                    title: "What's Coming Next",
                    desc: 'Follow active product milestones on our public roadmap and register for direct notifications when upcoming releases launch.',
                    href: '/coming-soon',
                    image: EDITORIAL_IMAGES.comingSoon,
                    alt: 'Sculptural translucent glass and ceramic geometric forms in morning light',
                    cta: 'Open Coming Soon portal',
                  },
                  {
                    title: 'Our Commitments',
                    desc: 'Read our guiding principles on user privacy, digital accessibility, security engineering, and transparent technology.',
                    href: '/commitments',
                    image: EDITORIAL_IMAGES.commitments,
                    alt: 'Diverse group collaborating comfortably in a sunlit modern library atrium',
                    cta: 'Read our commitments',
                  },
                ].map((card) => (
                  <Link
                    key={card.title}
                    to={card.href}
                    className="group flex flex-col rounded-3xl overflow-hidden border border-[#DADCE0] bg-white hover:border-[#1A73E8]/50 transition-colors"
                  >
                    <div className="aspect-[16/10] bg-[#F8F9FA] overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                          {card.title}
                        </h3>
                        <p className="mt-3 text-[15px] text-[#5F6368] leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                      <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8]">
                        <span>{card.cta}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'existing':
        return (
          <section key="existing" className="py-16 sm:py-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
                </div>
                <Link
                  to="/products"
                  className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
                >
                  Explore the full catalogue &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {existingProducts.map((product) => (
                  <article
                    key={product.id}
                    className="rounded-3xl border border-[#DADCE0] bg-white p-7 sm:p-8 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        {product.slug === 'deepsocial' ? (
                          <div className="flex h-16 min-w-16 items-center justify-center rounded-2xl border border-emerald-200/50 bg-white/80 px-3 shadow-sm backdrop-blur-xl">
                            <img
                              src="/brand/deepsocial-logo.svg"
                              alt="DeepSocial logo"
                              className="h-11 w-auto max-w-[150px] object-contain"
                              loading="eager"
                            />
                          </div>
                        ) : (
                          <ProductIcon
                            iconKey={product.iconKey}
                            accentColor={product.accentColor}
                            secondaryColor={product.secondaryColor}
                            name={product.name}
                            size="lg"
                          />
                        )}
                        <span className="text-xs font-medium text-[#5F6368]">
                          {product.lifecycleStatus}
                        </span>
                      </div>
                      <p className="mt-5 text-xs font-medium text-[#1A73E8]">
                        {categories.find((category) => category.slug === product.categorySlug)?.name}
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#202124]">
                        {product.name}
                      </h3>
                      {product.slug === 'zunify-ai' && (
                        <p className="mt-1 text-sm font-medium text-[#0F766E]">Assistant identity: Naira 1.1</p>
                      )}
                      <p className="mt-3 text-base text-[#5F6368] leading-relaxed">
                        {product.tagline}
                      </p>
                      <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>
                    <div className="mt-7 pt-5 border-t border-[#F1F3F4]">
                      <Link
                        to={`/products/${product.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#1A73E8] hover:underline"
                      >
                        Explore project <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'featured':
        return (
          <section key="featured" className="py-16 sm:py-24 bg-[#F8F9FA]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Browse all {products.length} products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProducts.map((product) => {
                  const isLive = product.lifecycleStatus === 'Live' && Boolean(product.officialUrl);
                  return (
                    <article
                      key={product.id}
                      className="bg-white rounded-3xl border border-[#DADCE0] p-7 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <ProductIcon
                            iconKey={product.iconKey}
                            accentColor={product.accentColor}
                            secondaryColor={product.secondaryColor}
                            name={product.name}
                            size="lg"
                          />
                          <span className="text-xs font-medium text-[#5F6368]">
                            {isLive ? 'Available Now' : product.lifecycleStatus}
                          </span>
                        </div>
                        <h3 className="mt-6 font-display text-xl font-semibold text-[#202124]">
                          {product.name}
                        </h3>
                        <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                          {product.shortDescription}
                        </p>
                      </div>

                      <div className="mt-7 pt-5 border-t border-[#F1F3F4] flex items-center justify-between gap-3">
                        <Link
                          to={`/products/${product.slug}`}
                          className="text-sm font-medium text-[#1A73E8] hover:underline"
                        >
                          Learn more
                        </Link>
                        {isLive && product.officialUrl ? (
                          <a
                            href={product.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0] transition-colors"
                          >
                            <span>Visit product</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setNotifyProduct(product)}
                            className="text-xs font-medium text-[#5F6368] hover:text-[#1A73E8] transition-colors"
                          >
                            Notify me
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'everyday':
        return (
          <section key="everyday" className="py-16 sm:py-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                  {title}
                </h2>
                <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
                {EVERYDAY_AUDIENCES.map((item, idx) => (
                  <div key={item.title} className="pt-5 border-t border-[#DADCE0]">
                    <p className="font-mono text-xs text-[#5F6368] tabular-nums mb-2">
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#202124]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                      {item.description}
                    </p>
                    <p className="mt-3 text-xs text-[#1A73E8]">{item.examples}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'discover50':
        return (
          <section key="discover50" className="py-16 sm:py-24 bg-[#F8F9FA]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
                >
                  <span>View full product catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Category Tabs */}
              <div
                role="tablist"
                aria-label="Product categories"
                className="flex flex-wrap items-center gap-2 mb-8 pb-2"
              >
                {roadmapCategories.map((cat) => {
                  const active = cat.slug === activeCategorySlug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategorySlug(cat.slug)}
                      className={`px-4 py-2.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#202124] text-white'
                          : 'bg-white text-[#5F6368] border border-[#DADCE0] hover:text-[#202124]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              {/* 10-Product Grid for Active Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {activeCategoryProducts.map((product) => (
                  <Link
                    key={product.id}
                    to={`/products/${product.slug}`}
                    className="group bg-white rounded-2xl border border-[#DADCE0] p-5 hover:border-[#1A73E8]/50 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <ProductIcon
                        iconKey={product.iconKey}
                        accentColor={product.accentColor}
                        secondaryColor={product.secondaryColor}
                        name={product.name}
                        size="md"
                      />
                      <h3 className="mt-4 font-display text-base font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                        {product.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#5F6368] leading-relaxed line-clamp-3">
                        {product.shortDescription}
                      </p>
                    </div>
                    <p className="mt-4 pt-3 border-t border-[#F1F3F4] text-xs text-[#5F6368]">
                      {product.lifecycleStatus}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'available':
        return (
          <section key="available" className="py-16 sm:py-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
                </div>
                <Link
                  to="/products/available"
                  className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
                >
                  View Available Now &rarr;
                </Link>
              </div>

              {availableProducts.length === 0 ? (
                <div className="rounded-3xl border border-[#DADCE0] bg-[#F8F9FA] p-10 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="max-w-2xl">
                    <h3 className="font-display text-xl font-semibold text-[#202124]">
                      Our first wave of standalone products is currently in preparation
                    </h3>
                    <p className="mt-2 text-[15px] text-[#5F6368] leading-relaxed">
                      Products appear in Available Now only after completing verification and
                      publishing an active official URL. Explore our 50-tool roadmap or visit the
                      separate DeepSocial and Zunify AI project pages.
                    </p>
                  </div>
                  <Link
                    to="/coming-soon"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] whitespace-nowrap shrink-0 self-start md:self-auto"
                  >
                    <span>Explore Coming Soon</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {availableProducts.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-3xl border border-[#DADCE0] bg-white p-7 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          {product.slug === 'deepsocial' ? (
                            <div className="flex h-14 min-w-14 items-center justify-center rounded-2xl border border-emerald-200/50 bg-white/80 px-3 shadow-sm backdrop-blur-xl">
                              <img
                                src="/brand/deepsocial-logo.svg"
                                alt="DeepSocial logo"
                                className="h-9 w-auto max-w-[140px] object-contain"
                                loading="eager"
                              />
                            </div>
                          ) : (
                            <ProductIcon
                              iconKey={product.iconKey}
                              accentColor={product.accentColor}
                              secondaryColor={product.secondaryColor}
                              name={product.name}
                              size="md"
                            />
                          )}
                          <span className="text-xs font-medium text-[#188038]">Available Now</span>
                        </div>
                        <h3 className="mt-5 font-display text-xl font-semibold text-[#202124]">
                          {product.name}
                        </h3>
                        <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                          {product.shortDescription}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-[#F1F3F4] flex items-center justify-between gap-3">
                        <Link
                          to={`/products/${product.slug}`}
                          className="text-sm font-medium text-[#1A73E8] hover:underline"
                        >
                          Learn more
                        </Link>
                        {product.officialUrl && (
                          <a
                            href={product.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0]"
                          >
                            <span>Visit product</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'comingsoon':
        return (
          <section key="comingsoon" className="py-16 sm:py-24 border-t border-[#F1F3F4]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
                </div>
                <Link
                  to="/coming-soon"
                  className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
                >
                  Open Coming Soon portal &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-3xl border border-[#DADCE0] bg-white p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <ProductIcon
                          iconKey={product.iconKey}
                          accentColor={product.accentColor}
                          secondaryColor={product.secondaryColor}
                          name={product.name}
                          size="md"
                        />
                        <span className="text-xs text-[#5F6368]">
                          {product.lifecycleStatus}
                          {product.launchDateConfirmed && product.expectedLaunchDate
                            ? ` · ${product.expectedLaunchDate}`
                            : ''}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold text-[#202124]">
                        {product.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#F1F3F4] flex items-center justify-between gap-3">
                      <Link
                        to={`/products/${product.slug}`}
                        className="text-sm font-medium text-[#202124] hover:text-[#1A73E8]"
                      >
                        Learn more
                      </Link>
                      <button
                        type="button"
                        onClick={() => setNotifyProduct(product)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DADCE0] text-xs font-medium text-[#1A73E8] hover:bg-[#E8F0FE] hover:border-[#1A73E8]/30 transition-colors"
                      >
                        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Notify me</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'innovation':
        return (
          <section key="innovation" className="py-16 sm:py-24 bg-[#F8F9FA]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-sm font-medium text-[#1A73E8] mb-3">Zunify Labs</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-4 text-base sm:text-lg text-[#5F6368] leading-relaxed">
                    {subtitle}
                  </p>

                  <div className="mt-8 space-y-5">
                    {innovation.slice(0, 3).map((item) => (
                      <div key={item.id} className="pt-4 border-t border-[#DADCE0]">
                        <div className="text-xs text-[#5F6368] mb-1">
                          {item.stage} · {item.section.toUpperCase()}
                        </div>
                        <h3 className="font-display text-base font-semibold text-[#202124]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#5F6368]">{item.summary}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link
                      to="/innovation"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#202124] text-white text-sm font-medium hover:bg-[#3C4043] transition-colors"
                    >
                      <span>Explore Innovation</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/innovation/roadmap"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#DADCE0] bg-white text-[#202124] text-sm font-medium hover:bg-[#F1F3F4] transition-colors"
                    >
                      <span>View public roadmap</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[340px] rounded-3xl overflow-hidden border border-[#DADCE0] bg-white">
                    <img
                      src={EDITORIAL_IMAGES.innovation}
                      alt="Zunify Labs research studio with natural daylight and architectural glass"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'news':
        return (
          <section key="news" className="py-16 sm:py-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
                </div>
                <Link
                  to="/news"
                  className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
                >
                  Visit Newsroom &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {articles.slice(0, 3).map((article) => (
                  <Link
                    key={article.id}
                    to={`/news/${article.slug}`}
                    className="group flex flex-col"
                  >
                    <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#DADCE0] bg-[#F8F9FA]">
                      <img
                        src={article.featuredImage}
                        alt={article.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#5F6368]">
                      <span>{article.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {article.publishedAt
                          ? new Date(article.publishedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'Published'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTimeMinutes} min read</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors leading-snug">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5F6368] line-clamp-2 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'commitments':
        return (
          <section key="commitments" className="py-16 sm:py-24 bg-[#F8F9FA]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <div className="lg:col-span-5">
                  <div className="h-full min-h-[320px] rounded-3xl overflow-hidden border border-[#DADCE0] bg-white">
                    <img
                      src={EDITORIAL_IMAGES.commitments}
                      alt="People collaborating in a bright, accessible modern workspace"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>

                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {commitments.map((c) => (
                      <Link
                        key={c.id}
                        to={`/commitments/${c.slug}`}
                        className="group p-5 rounded-2xl bg-white border border-[#DADCE0] hover:border-[#1A73E8]/50 transition-colors"
                      >
                        <h3 className="font-display text-base font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                          {c.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#5F6368] leading-relaxed">
                          {c.shortDescription}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'numbers':
        return (
          <section key="numbers" className="py-16 sm:py-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                  {title}
                </h2>
                <p className="mt-3 text-base sm:text-lg text-[#5F6368]">{subtitle}</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                {[
                  { label: 'Total products', value: stats.totalProducts },
                  { label: 'Live products', value: stats.liveProducts },
                  { label: 'Upcoming products', value: stats.upcomingProducts },
                  { label: 'Product categories', value: stats.categoriesCount },
                  { label: 'Supported platforms', value: stats.supportedPlatformsCount },
                  { label: 'Published updates', value: stats.publishedArticlesCount },
                ].map((stat) => (
                  <div key={stat.label} className="pt-5 border-t border-[#DADCE0]">
                    <div className="font-display text-4xl font-semibold text-[#202124] tabular-nums">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-sm text-[#5F6368]">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'newsletter':
        return (
          <section key="newsletter" className="py-16 sm:py-24">
            <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-[32px] bg-[#F8F9FA] border border-[#DADCE0] p-8 sm:p-12 lg:p-16">
                <div className="max-w-xl">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
                    {title}
                  </h2>
                  <p className="mt-3 text-base text-[#5F6368] leading-relaxed">{subtitle}</p>
                </div>

                {nlSuccess ? (
                  <div className="mt-8 p-5 rounded-2xl bg-[#E6F4EA] text-[#137333] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-sm">
                      <p className="font-medium">{nlSuccess.message}</p>
                      {nlSuccess.note && <p className="mt-1 text-xs opacity-90">{nlSuccess.note}</p>}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} className="mt-8 space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-4">
                        <label htmlFor="nl-name" className="sr-only">
                          Your name (optional)
                        </label>
                        <input
                          id="nl-name"
                          type="text"
                          value={nlName}
                          onChange={(e) => setNlName(e.target.value)}
                          placeholder="Name (optional)"
                          className="w-full px-4 py-3 text-sm bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label htmlFor="nl-email" className="sr-only">
                          Email address
                        </label>
                        <input
                          id="nl-email"
                          type="email"
                          required
                          value={nlEmail}
                          onChange={(e) => setNlEmail(e.target.value)}
                          placeholder="Enter your email address"
                          className="w-full px-4 py-3 text-sm bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          disabled={nlSubmitting}
                          className="w-full py-3 px-6 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60 transition-colors whitespace-nowrap"
                        >
                          {nlSubmitting ? 'Subscribing...' : 'Subscribe'}
                        </button>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#5F6368] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={nlConsent}
                        onChange={(e) => setNlConsent(e.target.checked)}
                        className="mt-0.5 rounded border-[#DADCE0] accent-[#1A73E8]"
                      />
                      <span>
                        I consent to receive official About Zunify product launch announcements and
                        newsroom updates from Zunify LLC. View our{' '}
                        <Link to="/privacy" className="text-[#1A73E8] hover:underline">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    {nlError && (
                      <p role="alert" className="text-sm text-[#D93025]">
                        {nlError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      {homepageSections.map((sec) => renderSection(sec.key, sec.title, sec.subtitle))}
      <NotifyMeModal product={notifyProduct} onClose={() => setNotifyProduct(null)} />
    </div>
  );
};
