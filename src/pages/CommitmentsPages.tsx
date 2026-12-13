import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EDITORIAL_IMAGES } from '../shared/seedData';

export const CommitmentsOverviewPage: React.FC = () => {
  const { commitments } = useZunify();

  useDocumentMeta({
    title: 'Our Commitments — About Zunify',
    description:
      'Explore Zunify LLC’s commitments to user privacy, security engineering, digital accessibility, responsible technology, and broader digital access.',
    canonicalPath: '/commitments',
  });

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-14 border-b border-[#DADCE0]">
        <div className="lg:col-span-7">
          <p className="text-sm font-medium text-[#1A73E8] mb-3">Our Commitments</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
            Principles built into every product we create.
          </h1>
          <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">
            Our commitments describe how we design, engineer, and communicate honestly across About
            Zunify and our 50-product ecosystem—grounded in practical safeguards rather than
            unsupported claims.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-[#DADCE0]">
            <img
              src={EDITORIAL_IMAGES.commitments}
              alt="People collaborating in a bright accessible library space"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {commitments.map((item) => (
          <Link
            key={item.id}
            to={`/commitments/${item.slug}`}
            className="group p-8 rounded-3xl border border-[#DADCE0] bg-white hover:border-[#1A73E8]/50 transition-colors flex flex-col justify-between"
          >
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                {item.title}
              </h2>
              <p className="mt-3 text-sm text-[#5F6368] leading-relaxed">
                {item.shortDescription}
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8]">
              <span>Read commitment</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const CommitmentDetailPage: React.FC<{ forcedSlug?: string }> = ({ forcedSlug }) => {
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const slug = forcedSlug ?? paramSlug;
  const { commitments } = useZunify();
  const item = commitments.find((c) => c.slug === slug) ?? commitments[0];

  useDocumentMeta({
    title: item ? `${item.title} — Our Commitments — About Zunify` : 'Commitments — About Zunify',
    description: item?.shortDescription || 'Zunify LLC commitments.',
    canonicalPath: item ? `/commitments/${item.slug}` : '/commitments',
  });

  if (!item) return null;

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <nav aria-label="Commitment topics" className="flex flex-wrap gap-2 pb-6 border-b border-[#DADCE0] mb-10">
        <Link
          to="/commitments"
          className="px-4 py-2 rounded-full text-sm font-medium bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]"
        >
          All Commitments
        </Link>
        {commitments.map((c) => (
          <Link
            key={c.id}
            to={`/commitments/${c.slug}`}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              c.slug === item.slug
                ? 'bg-[#202124] text-white'
                : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {c.title}
          </Link>
        ))}
      </nav>

      <p className="text-sm font-medium text-[#1A73E8] mb-3">Our Commitments</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
        {item.title}
      </h1>
      <p className="mt-4 text-xl text-[#5F6368] leading-relaxed">{item.shortDescription}</p>

      <div className="mt-10 space-y-5 text-base sm:text-lg text-[#3C4043] leading-relaxed">
        {item.bodyParagraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="mt-12 pt-10 border-t border-[#DADCE0]">
        <h2 className="font-display text-2xl font-semibold text-[#202124] mb-6">
          Guiding principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {item.principles.map((p, i) => (
            <div key={p.title} className="p-6 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0]">
              <p className="font-mono text-xs text-[#1A73E8] mb-2 tabular-nums">0{i + 1}</p>
              <h3 className="font-display text-base font-semibold text-[#202124]">{p.title}</h3>
              <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
