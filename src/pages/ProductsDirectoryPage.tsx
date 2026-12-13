import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Bell, LayoutGrid, List, Search, X } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { filterAndSortProducts } from '../lib/domain';
import {
  PRODUCT_LIFECYCLE_STATUSES,
  type Product,
  type ProductLifecycleStatus,
  type ProductPlatformSlug,
} from '../shared/types';
import { ProductIcon } from '../components/ProductIcon';
import { NotifyMeModal } from '../components/NotifyMeModal';

interface ProductsDirectoryPageProps {
  mode?: 'all' | 'category' | 'available';
}

export const ProductsDirectoryPage: React.FC<ProductsDirectoryPageProps> = ({ mode = 'all' }) => {
  const { slug: routeCategorySlug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories, platforms } = useZunify();
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  const search = searchParams.get('q') ?? '';
  const category =
    mode === 'category' && routeCategorySlug
      ? routeCategorySlug
      : (searchParams.get('category') ?? 'all');
  const statusParam =
    mode === 'available' ? 'available' : (searchParams.get('status') ?? 'all');
  const platformParam = (searchParams.get('platform') ?? 'all') as ProductPlatformSlug | 'all';
  const featuredOnly = searchParams.get('featured') === 'true';
  const sort = (searchParams.get('sort') ?? 'order') as 'order' | 'alpha-asc' | 'alpha-desc' | 'recent';
  const view = searchParams.get('view') === 'list' ? 'list' : 'grid';

  const currentCategory = categories.find((c) => c.slug === category);

  const pageTitle =
    mode === 'available'
      ? 'Available Now — About Zunify'
      : mode === 'category' && currentCategory
        ? `${currentCategory.name} — About Zunify Products`
        : 'All 50 Products — About Zunify';

  const pageSubtitle =
    mode === 'available'
      ? 'Verified Zunify products currently live and available for public use.'
      : mode === 'category' && currentCategory
        ? currentCategory.description
        : 'Explore the complete Zunify technology ecosystem across documents, creative media, finance, audio-video, and developer utilities.';

  useDocumentMeta({
    title: pageTitle,
    description: pageSubtitle,
    canonicalPath:
      mode === 'available'
        ? '/products/available'
        : mode === 'category' && routeCategorySlug
          ? `/products/category/${routeCategorySlug}`
          : '/products',
  });

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'false' || value === 'order') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        category,
        status: statusParam as ProductLifecycleStatus | 'all' | 'available' | 'upcoming',
        platform: platformParam,
        featuredOnly,
        sort,
      }),
    [products, search, category, statusParam, platformParam, featuredOnly, sort]
  );

  const categoryNameBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  const platformNameBySlug = useMemo(
    () => new Map(platforms.map((p) => [p.slug, p.name])),
    [platforms]
  );

  const hasActiveFilters = Boolean(
    search ||
      (mode !== 'category' && category !== 'all') ||
      (mode !== 'available' && statusParam !== 'all') ||
      platformParam !== 'all' ||
      featuredOnly
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#5F6368] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#1A73E8]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/products" className="hover:text-[#1A73E8]">
          Products
        </Link>
        {mode === 'category' && currentCategory && (
          <>
            <span aria-hidden="true">/</span>
            <span className="text-[#202124]">{currentCategory.name}</span>
          </>
        )}
        {mode === 'available' && (
          <>
            <span aria-hidden="true">/</span>
            <span className="text-[#202124]">Available Now</span>
          </>
        )}
      </nav>

      {/* Header */}
      <div className="max-w-3xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
          {mode === 'available'
            ? 'Available now'
            : mode === 'category' && currentCategory
              ? currentCategory.name
              : 'Our products'}
        </h1>
        <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">{pageSubtitle}</p>
      </div>

      {/* Category Quick Links */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#DADCE0] pb-6">
        <Link
          to="/products"
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
            mode === 'all' && category === 'all'
              ? 'bg-[#202124] text-white'
              : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
          }`}
        >
          All ({products.length})
        </Link>
        {categories.map((cat) => {
          const count = products.filter((p) => p.categorySlug === cat.slug).length;
          const active = category === cat.slug;
          return (
            <Link
              key={cat.id}
              to={`/products/category/${cat.slug}`}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#202124] text-white'
                  : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {cat.name} ({count})
            </Link>
          );
        })}
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="mt-6 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 min-w-[220px] relative">
          <Search
            className="w-4 h-4 text-[#5F6368] absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="directory-search" className="sr-only">
            Search products
          </label>
          <input
            id="directory-search"
            type="search"
            value={search}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Search by product name or capability..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 lg:shrink-0">
          {mode !== 'available' && (
            <div>
              <label htmlFor="filter-status" className="sr-only">
                Filter by lifecycle status
              </label>
              <select
                id="filter-status"
                value={statusParam}
                onChange={(e) => updateParam('status', e.target.value)}
                className="px-3 py-2.5 text-sm bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] max-w-[155px]"
              >
                <option value="all">All statuses</option>
                <option value="available">Available Now (Live)</option>
                <option value="upcoming">Upcoming / Coming Soon</option>
                {PRODUCT_LIFECYCLE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="filter-platform" className="sr-only">
              Filter by platform
            </label>
            <select
              id="filter-platform"
              value={platformParam}
              onChange={(e) => updateParam('platform', e.target.value)}
              className="px-3 py-2.5 text-sm bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] max-w-[155px]"
            >
              <option value="all">All platforms</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="filter-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3 py-2.5 text-sm bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] max-w-[160px]"
            >
              <option value="order">Ecosystem order</option>
              <option value="alpha-asc">Alphabetical (A–Z)</option>
              <option value="alpha-desc">Alphabetical (Z–A)</option>
              <option value="recent">Recently updated</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => updateParam('featured', featuredOnly ? null : 'true')}
            className={`px-3.5 py-2.5 text-sm rounded-full border transition-colors whitespace-nowrap ${
              featuredOnly
                ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1A73E8] font-medium'
                : 'bg-white border-[#DADCE0] text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Featured
          </button>

          <div className="inline-flex items-center p-1 bg-[#F8F9FA] border border-[#DADCE0] rounded-full">
            <button
              type="button"
              onClick={() => updateParam('view', null)}
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
              className={`p-1.5 rounded-full transition-colors ${
                view === 'grid' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#5F6368]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => updateParam('view', 'list')}
              aria-label="List view"
              aria-pressed={view === 'list'}
              className={`p-1.5 rounded-full transition-colors ${
                view === 'list' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#5F6368]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-sm text-[#5F6368]">
        <p className="tabular-nums">
          Showing <strong className="text-[#202124]">{filtered.length}</strong>{' '}
          {filtered.length === 1 ? 'product' : 'products'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1A73E8] hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      {/* Product Grid / List */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#DADCE0] bg-[#F8F9FA] p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#202124]">
            {mode === 'available'
              ? 'No products are currently marked Available Now'
              : 'No matching products found'}
          </h2>
          <p className="mt-2 text-sm text-[#5F6368] max-w-lg mx-auto">
            {mode === 'available'
              ? 'Products appear here once verified and published with an active official URL. Browse our Coming Soon portal to follow upcoming launches.'
              : 'Try broadening your search terms or clearing active category and platform filters.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            {mode === 'available' ? (
              <Link
                to="/coming-soon"
                className="px-6 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
              >
                Explore Coming Soon
              </Link>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
              >
                Show all products
              </button>
            )}
          </div>
        </div>
      ) : view === 'grid' ? (
        <div
          className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          data-testid="product-directory-grid"
        >
          {filtered.map((product) => {
            const isLive = product.lifecycleStatus === 'Live' && Boolean(product.officialUrl);
            return (
              <article
                key={product.id}
                className="rounded-3xl border border-[#DADCE0] bg-white p-7 flex flex-col justify-between hover:border-[#1A73E8]/50 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <ProductIcon
                      iconKey={product.iconKey}
                      accentColor={product.accentColor}
                      secondaryColor={product.secondaryColor}
                      name={product.name}
                      size="md"
                    />
                    <span
                      className={`text-xs font-medium ${
                        isLive ? 'text-[#188038]' : 'text-[#5F6368]'
                      }`}
                    >
                      {isLive ? 'Available Now' : product.lifecycleStatus}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs text-[#5F6368]">
                      {categoryNameBySlug.get(product.categorySlug) ?? product.categorySlug}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[#202124]">
                      <Link
                        to={`/products/${product.slug}`}
                        className="hover:text-[#1A73E8] transition-colors"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                      {product.shortDescription}
                    </p>
                  </div>

                  <p className="mt-4 text-xs text-[#5F6368]">
                    {product.platforms
                      .map((pl) => platformNameBySlug.get(pl) ?? pl)
                      .join(' · ')}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F1F3F4] flex items-center justify-between gap-3">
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
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0]"
                    >
                      <span>Visit product</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setNotifyProduct(product)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#5F6368] hover:text-[#1A73E8]"
                    >
                      <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Notify me</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div
          className="mt-8 divide-y divide-[#DADCE0] border-y border-[#DADCE0]"
          data-testid="product-directory-list"
        >
          {filtered.map((product) => {
            const isLive = product.lifecycleStatus === 'Live' && Boolean(product.officialUrl);
            return (
              <article
                key={product.id}
                className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <ProductIcon
                    iconKey={product.iconKey}
                    accentColor={product.accentColor}
                    secondaryColor={product.secondaryColor}
                    name={product.name}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5F6368]">
                      <span>{categoryNameBySlug.get(product.categorySlug)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isLive ? 'text-[#188038] font-medium' : ''}>
                        {isLive ? 'Available Now' : product.lifecycleStatus}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {product.platforms.map((pl) => platformNameBySlug.get(pl) ?? pl).join(', ')}
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-semibold text-[#202124]">
                      <Link
                        to={`/products/${product.slug}`}
                        className="hover:text-[#1A73E8] transition-colors"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-[#5F6368]">{product.shortDescription}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
                  <Link
                    to={`/products/${product.slug}`}
                    className="px-4 py-2 rounded-full border border-[#DADCE0] text-xs font-medium text-[#202124] hover:border-[#1A73E8] hover:text-[#1A73E8] whitespace-nowrap"
                  >
                    Learn more
                  </Link>
                  {isLive && product.officialUrl ? (
                    <a
                      href={product.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0] whitespace-nowrap"
                    >
                      <span>Visit product</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setNotifyProduct(product)}
                      className="px-4 py-2 rounded-full bg-[#F8F9FA] text-xs font-medium text-[#1A73E8] hover:bg-[#E8F0FE] whitespace-nowrap"
                    >
                      Notify me
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <NotifyMeModal product={notifyProduct} onClose={() => setNotifyProduct(null)} />
    </div>
  );
};
