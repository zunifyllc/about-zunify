import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Calendar, ArrowRight } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { isUpcomingStatus } from '../lib/domain';
import type { Product } from '../shared/types';
import { ProductIcon } from '../components/ProductIcon';
import { NotifyMeModal } from '../components/NotifyMeModal';
import { EDITORIAL_IMAGES } from '../shared/seedData';

const EXISTING_PROJECT_CATEGORY_SLUGS = ['social-community', 'ai-assistants'];

export const ComingSoonPage: React.FC = () => {
  const { products, categories, roadmap } = useZunify();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  useDocumentMeta({
    title: 'Coming Soon Portal — About Zunify',
    description:
      'Explore the 50-tool Zunify roadmap, review planned capabilities, and register for launch notifications. DeepSocial and Zunify AI have separate project pages in the full catalogue.',
    canonicalPath: '/coming-soon',
  });

  const upcomingProducts = useMemo(() => {
    return products
      .filter(
        (p) =>
          isUpcomingStatus(p.lifecycleStatus) &&
          !EXISTING_PROJECT_CATEGORY_SLUGS.includes(p.categorySlug)
      )
      .filter((p) => (selectedCategory === 'all' ? true : p.categorySlug === selectedCategory));
  }, [products, selectedCategory]);

  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  const getCountdownDays = (isoDate: string | null, confirmed: boolean): number | null => {
    if (!confirmed || !isoDate) return null;
    const diff = new Date(isoDate).getTime() - Date.now();
    if (Number.isNaN(diff) || diff <= 0) return null;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Editorial Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-14 border-b border-[#DADCE0]">
        <div className="lg:col-span-7">
          <p className="text-sm font-medium text-[#1A73E8] mb-3">Coming Soon Portal</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
            What’s coming next from Zunify.
          </h1>
          <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">
            Every upcoming Zunify product is developed and verified independently before launch.
            Review planned capabilities below and subscribe to receive direct notifications for the
            tools that matter most to you.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/innovation/roadmap"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#202124] text-white text-sm font-medium hover:bg-[#3C4043]"
            >
              <span>View public roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
            >
              <span>Full product directory</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-[#DADCE0] bg-[#F8F9FA]">
            <img
              src={EDITORIAL_IMAGES.comingSoon}
              alt="Sculptural geometric forms representing upcoming Zunify products in development"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#202124] text-white'
              : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
          }`}
        >
          All upcoming ({products.filter((p) => isUpcomingStatus(p.lifecycleStatus)).length})
        </button>
        {categories.filter((cat) => !EXISTING_PROJECT_CATEGORY_SLUGS.includes(cat.slug)).map((cat) => {
          const count = products.filter(
            (p) => p.categorySlug === cat.slug && isUpcomingStatus(p.lifecycleStatus)
          ).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#202124] text-white'
                  : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Upcoming Product Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {upcomingProducts.map((product) => {
          const daysLeft = getCountdownDays(product.expectedLaunchDate, product.launchDateConfirmed);
          return (
            <article
              key={product.id}
              className="rounded-3xl border border-[#DADCE0] bg-white p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <ProductIcon
                    iconKey={product.iconKey}
                    accentColor={product.accentColor}
                    secondaryColor={product.secondaryColor}
                    name={product.name}
                    size="md"
                  />
                  <span className="text-xs text-[#5F6368] font-medium">
                    {product.lifecycleStatus}
                  </span>
                </div>

                <p className="mt-4 text-xs text-[#5F6368]">
                  {categoryName.get(product.categorySlug)}
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-[#202124]">
                  <Link to={`/products/${product.slug}`} className="hover:text-[#1A73E8]">
                    {product.name}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                  {product.shortDescription}
                </p>

                {product.features.length > 0 && (
                  <ul className="mt-4 pt-4 border-t border-[#F1F3F4] space-y-1.5 text-xs text-[#5F6368]">
                    {product.features.slice(0, 2).map((f) => (
                      <li key={f.id}>Planned: {f.title}</li>
                    ))}
                  </ul>
                )}

                {daysLeft !== null && (
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#1A73E8] tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      Approved target: {product.expectedLaunchDate} ({daysLeft} days)
                    </span>
                  </div>
                )}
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-xs font-medium hover:bg-[#D2E3FC] transition-colors"
                >
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Notify me</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Roadmap Snapshot */}
      {roadmap.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#DADCE0]">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#202124]">
                Ecosystem rollout milestones
              </h2>
              <p className="mt-2 text-sm text-[#5F6368]">
                High-level phases guiding our standalone product releases.
              </p>
            </div>
            <Link
              to="/innovation/roadmap"
              className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
            >
              Full roadmap &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roadmap.slice(0, 3).map((item) => (
              <div key={item.id} className="p-6 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0]">
                <p className="text-xs font-medium text-[#1A73E8]">
                  {item.quarterLabel} · {item.stage}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#202124]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <NotifyMeModal product={notifyProduct} onClose={() => setNotifyProduct(null)} />
    </div>
  );
};
