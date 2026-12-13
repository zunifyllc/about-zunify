import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { StaticPage } from '../shared/types';

export const LegalOrStaticPage: React.FC<{ slug: string; canonicalPath: string }> = ({
  slug,
  canonicalPath,
}) => {
  const { settings } = useZunify();
  const [page, setPage] = useState<StaticPage | null>(null);

  useEffect(() => {
    fetch(`/api/pages/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPage(d?.page ?? null))
      .catch(() => {});
  }, [slug]);

  useDocumentMeta({
    title: page?.seoTitle || `${slug} — About Zunify`,
    description: page?.seoDescription || 'Official information and trust documentation for About Zunify.',
    canonicalPath,
  });

  const brandSwatches = [
    { name: 'Zunify Blue', hex: '#1A73E8', role: 'Primary actions & interactive links' },
    { name: 'Primary Ink', hex: '#202124', role: 'Headlines & primary body text' },
    { name: 'Secondary Ink', hex: '#5F6368', role: 'Supporting descriptions & metadata' },
    { name: 'Surface Tint', hex: '#F8F9FA', role: 'Editorial bands & card surfaces' },
    { name: 'Ecosystem Green', hex: '#34A853', role: 'Live availability & finance accents' },
    { name: 'Ecosystem Yellow', hex: '#FBBC04', role: 'Highlights & warm brand spectrum' },
    { name: 'Ecosystem Red', hex: '#EA4335', role: 'Document suite & alert states' },
  ];

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-xs text-[#5F6368] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#1A73E8]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#202124]">{page?.title ?? slug}</span>
      </nav>

      <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
        {page?.title ?? 'About Zunify'}
      </h1>
      {page?.subtitle && (
        <p className="mt-4 text-xl text-[#5F6368] leading-relaxed">{page.subtitle}</p>
      )}

      {page?.requiresOwnerReview && (
        <div className="mt-6 p-4 rounded-2xl bg-[#FEF7E0] border border-[#FBBC04]/40 text-xs text-[#7B5200]">
          Editable draft notice: This document reflects implemented website behavior and is prepared
          for final owner review inside the About Zunify Administration Panel.
        </div>
      )}

      {slug === 'brand' && (
        <div className="mt-10 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-10 rounded-3xl bg-white border border-[#DADCE0] flex flex-col items-center justify-center gap-4">
              <img
                src={settings.logoUrl}
                alt="Official Zunify emblem on light background"
                className="w-20 h-20 object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-2xl font-semibold text-[#202124]">
                About Zunify
              </span>
              <span className="text-xs text-[#5F6368]">Light surface lockup</span>
            </div>
            <div className="p-10 rounded-3xl bg-[#202124] flex flex-col items-center justify-center gap-4">
              <img
                src={settings.logoUrl}
                alt="Official Zunify emblem on dark background"
                className="w-20 h-20 object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-2xl font-semibold text-white">About Zunify</span>
              <span className="text-xs text-white/70">Dark surface lockup</span>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold text-[#202124] mb-4">
              Official Color System
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {brandSwatches.map((sw) => (
                <div
                  key={sw.hex}
                  className="p-4 rounded-2xl border border-[#DADCE0] bg-white flex items-center gap-3.5"
                >
                  <div
                    className="w-12 h-12 rounded-xl border border-black/10 shrink-0"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <div>
                    <p className="font-display text-sm font-semibold text-[#202124]">{sw.name}</p>
                    <p className="font-mono text-xs text-[#5F6368]">{sw.hex}</p>
                    <p className="text-[11px] text-[#5F6368] mt-0.5">{sw.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 space-y-5 text-base text-[#3C4043] leading-relaxed">
        {(page?.contentParagraphs ?? []).map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      {slug === 'support' && (
        <div className="mt-10 pt-8 border-t border-[#DADCE0] flex flex-wrap gap-4">
          <Link
            to="/about/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
          >
            <span>Open Contact Form</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
          >
            <span>Browse Product FAQs</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  useDocumentMeta({
    title: 'Page Not Found (404) — About Zunify',
    description: 'The page you requested could not be found on About Zunify.',
  });

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="font-mono text-sm text-[#1A73E8] mb-3">404</p>
      <h1 className="font-display text-4xl font-semibold text-[#202124]">Page not found</h1>
      <p className="mt-4 text-base text-[#5F6368] leading-relaxed">
        The link you followed may be outdated or moved. Explore our 50-product directory or search
        About Zunify below.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
        >
          Return home
        </Link>
        <Link
          to="/products"
          className="px-6 py-3 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
        >
          All products
        </Link>
        <Link
          to="/search"
          className="px-6 py-3 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
        >
          Search
        </Link>
      </div>
    </div>
  );
};
