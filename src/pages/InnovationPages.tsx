import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EDITORIAL_IMAGES } from '../shared/seedData';

const INNOVATION_NAV = [
  { label: 'Overview', href: '/innovation' },
  { label: 'Zunify Labs', href: '/innovation/labs' },
  { label: 'Research', href: '/innovation/research' },
  { label: 'Experiments', href: '/innovation/experiments' },
  { label: 'Public Roadmap', href: '/innovation/roadmap' },
];

export const InnovationPage: React.FC<{
  section: 'overview' | 'labs' | 'research' | 'experiments';
}> = ({ section }) => {
  const { innovation, products } = useZunify();

  const metaBySection = {
    overview: {
      title: 'Innovation at Zunify',
      subtitle:
        'Exploring browser-first architecture, accessible interfaces, and privacy-focused engineering across the 50-tool roadmap and projects such as DeepSocial and Zunify AI.',
      path: '/innovation',
    },
    labs: {
      title: 'Zunify Labs',
      subtitle: 'Shared technical foundations, experimental prototypes, and next-generation web tooling.',
      path: '/innovation/labs',
    },
    research: {
      title: 'Research and Development',
      subtitle: 'Applied research in lightweight client processing, OCR, and accessible financial modeling.',
      path: '/innovation/research',
    },
    experiments: {
      title: 'Experiments',
      subtitle: 'Early engineering explorations validating new user workflows before product graduation.',
      path: '/innovation/experiments',
    },
  }[section];

  useDocumentMeta({
    title: `${metaBySection.title} — About Zunify`,
    description: metaBySection.subtitle,
    canonicalPath: metaBySection.path,
  });

  const visibleItems = useMemo(
    () => (section === 'overview' ? innovation : innovation.filter((i) => i.section === section)),
    [innovation, section]
  );

  const productBySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <nav aria-label="Innovation sections" className="flex flex-wrap gap-2 pb-6 border-b border-[#DADCE0] mb-10">
        {INNOVATION_NAV.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              item.href === metaBySection.path
                ? 'bg-[#202124] text-white'
                : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-14 border-b border-[#DADCE0]">
        <div className="lg:col-span-7">
          <p className="text-sm font-medium text-[#1A73E8] mb-3">Zunify Innovation</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
            {metaBySection.title}
          </h1>
          <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">{metaBySection.subtitle}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/innovation/roadmap"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
            >
              <span>Explore public roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/coming-soon"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
            >
              <span>Upcoming products</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-[#DADCE0] bg-[#F8F9FA]">
            <img
              src={EDITORIAL_IMAGES.innovation}
              alt="Bright modern Zunify research studio"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl border border-[#DADCE0] bg-white p-8 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-medium text-[#1A73E8]">
                {item.section.toUpperCase()} · {item.stage}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#202124]">
                {item.title}
              </h2>
              <p className="mt-3 text-base text-[#3C4043] leading-relaxed">{item.summary}</p>
              <p className="mt-3 text-sm text-[#5F6368] leading-relaxed">{item.details}</p>
            </div>

            {item.relatedProductSlugs.length > 0 && (
              <div className="mt-6 pt-4 border-t border-[#F1F3F4] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                <span className="text-[#5F6368]">Related products:</span>
                {item.relatedProductSlugs.map((slug) => {
                  const p = productBySlug.get(slug);
                  if (!p) return null;
                  return (
                    <Link
                      key={slug}
                      to={`/products/${slug}`}
                      className="font-medium text-[#1A73E8] hover:underline"
                    >
                      {p.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export const RoadmapPage: React.FC = () => {
  const { roadmap, categories } = useZunify();
  const [stageFilter, setStageFilter] = useState<string>('all');

  useDocumentMeta({
    title: 'Public Product Roadmap — About Zunify',
    description:
      'Follow approved public development phases, research initiatives, and completed milestones across the Zunify ecosystem.',
    canonicalPath: '/innovation/roadmap',
  });

  const filtered = useMemo(
    () => (stageFilter === 'all' ? roadmap : roadmap.filter((r) => r.stage === stageFilter)),
    [roadmap, stageFilter]
  );

  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <nav aria-label="Innovation sections" className="flex flex-wrap gap-2 pb-6 border-b border-[#DADCE0] mb-10">
        {INNOVATION_NAV.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              item.href === '/innovation/roadmap'
                ? 'bg-[#202124] text-white'
                : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#1A73E8] mb-3">Public Product Roadmap</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
          Development milestones.
        </h1>
        <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">
          Database-driven public roadmap of approved Zunify milestones. Dates are announced only once
          a product release is officially verified.
        </p>
      </div>

      {/* Stage Filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {['all', 'Completed', 'In Progress', 'Planned', 'Research'].map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => setStageFilter(stage)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              stageFilter === stage
                ? 'bg-[#202124] text-white'
                : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {stage === 'all' ? 'All milestones' : stage}
          </button>
        ))}
      </div>

      {/* Milestone List */}
      <div className="mt-8 space-y-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="p-7 rounded-3xl border border-[#DADCE0] bg-white flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5F6368]">
                <span className="font-medium text-[#1A73E8]">{item.quarterLabel}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    item.stage === 'Completed'
                      ? 'text-[#188038] font-medium'
                      : 'text-[#202124] font-medium'
                  }
                >
                  {item.stage}
                </span>
                <span aria-hidden="true">·</span>
                <span>{categoryName.get(item.categorySlug) ?? item.categorySlug}</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#202124]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">{item.description}</p>
            </div>
            {item.productSlug && (
              <Link
                to={`/products/${item.productSlug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap shrink-0"
              >
                <span>View product</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};
