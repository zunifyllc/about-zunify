import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { ProductIcon } from './ProductIcon';

interface ProductsLauncherProps {
  onClose: () => void;
}

export const ProductsLauncher: React.FC<ProductsLauncherProps> = ({ onClose }) => {
  const { products, categories } = useZunify();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const launcherProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.showInLauncher)
      .filter((p) => (activeCategory === 'all' ? true : p.categorySlug === activeCategory))
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q) ||
            p.categorySlug.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => a.launcherOrder - b.launcherOrder || a.name.localeCompare(b.name));
  }, [products, query, activeCategory]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured && p.showInLauncher).slice(0, 6),
    [products]
  );

  return (
    <div
      role="dialog"
      aria-label="Zunify Products Launcher"
      className="fixed sm:absolute right-2 sm:right-0 top-[68px] sm:top-12 w-[calc(100vw-16px)] sm:w-[420px] max-h-[80vh] bg-white rounded-3xl border border-[#DADCE0] shadow-xl flex flex-col overflow-hidden z-50"
    >
      {/* Header & Search */}
      <div className="p-4 border-b border-[#F1F3F4]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#202124]">Zunify Products</h2>
            <p className="text-xs text-[#5F6368]">
              {products.length} products in the Zunify ecosystem
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Products Launcher"
            className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[#5F6368] hover:bg-[#F8F9FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="launcher-product-search" className="sr-only">
            Filter products in launcher
          </label>
          <input
            id="launcher-product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-full text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:border-[#1A73E8] focus:outline-none"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              activeCategory === 'all'
                ? 'bg-[#E8F0FE] text-[#1A73E8]'
                : 'text-[#5F6368] hover:bg-[#F8F9FA]'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === cat.slug
                  ? 'bg-[#E8F0FE] text-[#1A73E8]'
                  : 'text-[#5F6368] hover:bg-[#F8F9FA]'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="overflow-y-auto p-4 space-y-5 flex-1">
        {!query && activeCategory === 'all' && featuredProducts.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-[#5F6368] mb-2.5 px-1">Featured</p>
            <div className="grid grid-cols-3 gap-2">
              {featuredProducts.map((product) => {
                const isLive = product.lifecycleStatus === 'Live' && Boolean(product.officialUrl);
                return (
                  <Link
                    key={product.id}
                    to={`/products/${product.slug}`}
                    onClick={onClose}
                    className="group flex flex-col items-center text-center p-2.5 rounded-2xl hover:bg-[#F8F9FA] transition-colors"
                  >
                    <ProductIcon
                      iconKey={product.iconKey}
                      accentColor={product.accentColor}
                      secondaryColor={product.secondaryColor}
                      name={product.name}
                      size="md"
                    />
                    <span className="mt-2 text-xs font-medium text-[#202124] group-hover:text-[#1A73E8] truncate w-full">
                      {product.name}
                    </span>
                    <span className="text-[11px] text-[#5F6368]">
                      {isLive ? 'Live' : product.lifecycleStatus}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-[#5F6368] mb-2.5 px-1">
            {query ? `Matching products (${launcherProducts.length})` : `Ecosystem Directory (${launcherProducts.length})`}
          </p>

          {launcherProducts.length === 0 ? (
            <p className="text-sm text-[#5F6368] text-center py-8">
              No products matched “{query}”.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {launcherProducts.map((product) => {
                const isLive = product.lifecycleStatus === 'Live' && Boolean(product.officialUrl);
                return (
                  <div
                    key={product.id}
                    className="group relative flex flex-col items-center text-center p-2.5 rounded-2xl hover:bg-[#F8F9FA] transition-colors"
                  >
                    <Link
                      to={`/products/${product.slug}`}
                      onClick={onClose}
                      className="flex flex-col items-center w-full"
                    >
                      <ProductIcon
                        iconKey={product.iconKey}
                        accentColor={product.accentColor}
                        secondaryColor={product.secondaryColor}
                        name={product.name}
                        size="sm"
                      />
                      <span className="mt-2 text-xs font-medium text-[#202124] group-hover:text-[#1A73E8] truncate w-full">
                        {product.name}
                      </span>
                      <span className="text-[10px] text-[#5F6368] truncate w-full">
                        {isLive ? 'Available Now' : product.lifecycleStatus}
                      </span>
                    </Link>
                    {isLive && product.officialUrl && (
                      <a
                        href={product.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${product.name} directly`}
                        className="absolute top-1.5 right-1.5 p-1 text-[#1A73E8] opacity-70 hover:opacity-100"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="p-3.5 border-t border-[#F1F3F4] bg-[#F8F9FA] flex items-center justify-between gap-3">
        <Link
          to="/products"
          onClick={onClose}
          className="w-full py-2 px-4 text-center text-sm font-medium text-[#1A73E8] bg-white border border-[#DADCE0] rounded-full hover:bg-[#E8F0FE] hover:border-[#1A73E8]/30 transition-colors"
        >
          View all {products.length} products
        </Link>
      </div>
    </div>
  );
};
