import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bell } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { Product, ProductPlatformSlug } from '../shared/types';
import { ProductIcon } from '../components/ProductIcon';
import { NotifyMeModal } from '../components/NotifyMeModal';

interface PlatformDirectoryPageProps {
  title: string;
  description: string;
  canonicalPath: string;
  platformSlugs: ProductPlatformSlug[];
  siblingLinks?: { label: string; href: string }[];
}

export const PlatformDirectoryPage: React.FC<PlatformDirectoryPageProps> = ({
  title,
  description,
  canonicalPath,
  platformSlugs,
  siblingLinks = [],
}) => {
  const { products } = useZunify();
  const [notifyProduct, setNotifyProduct] = useState<Product | null>(null);

  useDocumentMeta({
    title: `${title} — About Zunify`,
    description,
    canonicalPath,
  });

  const matchingProducts = useMemo(
    () =>
      products.filter((p) => p.platforms.some((pl) => platformSlugs.includes(pl))),
    [products, platformSlugs]
  );

  const liveProducts = matchingProducts.filter(
    (p) => p.lifecycleStatus === 'Live' && Boolean(p.officialUrl)
  );
  const plannedProducts = matchingProducts.filter(
    (p) => !(p.lifecycleStatus === 'Live' && Boolean(p.officialUrl))
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-xs text-[#5F6368] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#1A73E8]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/products" className="hover:text-[#1A73E8]">
          Products
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#202124]">{title}</span>
      </nav>

      <div className="max-w-3xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
          {title}
        </h1>
        <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">{description}</p>
      </div>

      {siblingLinks.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2 pb-6 border-b border-[#DADCE0]">
          {siblingLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                link.href === canonicalPath
                  ? 'bg-[#202124] text-white'
                  : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      {matchingProducts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#DADCE0] bg-[#F8F9FA] p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#202124]">
            No releases published for {title} yet
          </h2>
          <p className="mt-3 text-base text-[#5F6368] max-w-xl mx-auto leading-relaxed">
            Zunify publishes official application packages and browser extensions only after full
            verification. As future {title.toLowerCase()} are added through our platform catalog,
            they will appear here automatically.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/products"
              className="px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
            >
              Browse all 50 products
            </Link>
            <Link
              to="/innovation/roadmap"
              className="px-6 py-3 rounded-full border border-[#DADCE0] bg-white text-sm font-medium text-[#202124] hover:bg-[#F1F3F4]"
            >
              View product roadmap
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {liveProducts.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124] mb-6">
                Available now ({liveProducts.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveProducts.map((product) => (
                  <article
                    key={product.id}
                    className="rounded-3xl border border-[#DADCE0] bg-white p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <ProductIcon
                          iconKey={product.iconKey}
                          accentColor={product.accentColor}
                          secondaryColor={product.secondaryColor}
                          name={product.name}
                          size="md"
                        />
                        <span className="text-xs font-medium text-[#188038]">Available Now</span>
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold text-[#202124]">
                        {product.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#F1F3F4] flex items-center justify-between">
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
                          className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0]"
                        >
                          <span>Visit</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {plannedProducts.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#202124] mb-2">
                Planned for {title} ({plannedProducts.length})
              </h2>
              <p className="text-sm text-[#5F6368] mb-6">
                Upcoming products targeting this platform. Register to be notified upon verified launch.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plannedProducts.map((product) => (
                  <article
                    key={product.id}
                    className="rounded-3xl border border-[#DADCE0] bg-white p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <ProductIcon
                          iconKey={product.iconKey}
                          accentColor={product.accentColor}
                          secondaryColor={product.secondaryColor}
                          name={product.name}
                          size="md"
                        />
                        <span className="text-xs text-[#5F6368]">{product.lifecycleStatus}</span>
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold text-[#202124]">
                        <Link to={`/products/${product.slug}`} className="hover:text-[#1A73E8]">
                          {product.name}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#F1F3F4] flex items-center justify-between">
                      <Link
                        to={`/products/${product.slug}`}
                        className="text-sm font-medium text-[#202124] hover:text-[#1A73E8]"
                      >
                        Learn more
                      </Link>
                      <button
                        type="button"
                        onClick={() => setNotifyProduct(product)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1A73E8] hover:underline"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>Notify me</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <NotifyMeModal product={notifyProduct} onClose={() => setNotifyProduct(null)} />
    </div>
  );
};
