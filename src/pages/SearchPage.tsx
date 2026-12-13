import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import type { SearchResultItem } from '../shared/types';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const SUGGESTED_QUERIES = ['DeepSocial', 'Zunify AI', 'Naira 1.1', 'PDF', 'Image', 'Mortgage', 'Roadmap'];

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[#E8F0FE] text-[#1A73E8] rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';
  const [input, setInput] = useState(initialQ);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeType, setActiveType] = useState<string>('all');

  useDocumentMeta({
    title: initialQ ? `Search "${initialQ}" — About Zunify` : 'Search — About Zunify',
    description: 'Search the Zunify product ecosystem, including DeepSocial and Zunify AI with Naira 1.1, plus categories, newsroom articles, and company pages.',
    canonicalPath: '/search',
  });

  useEffect(() => {
    setInput(initialQ);
  }, [initialQ]);

  useEffect(() => {
    const q = input.trim();
    const timer = setTimeout(async () => {
      if (q !== initialQ) {
        const next = new URLSearchParams();
        if (q) next.set('q', q);
        setSearchParams(next, { replace: true });
      }
      if (!q) {
        setResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results ?? []);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [input, initialQ, setSearchParams]);

  const countsByType = useMemo(() => {
    const map: Record<string, number> = { all: results.length };
    for (const r of results) {
      map[r.type] = (map[r.type] ?? 0) + 1;
    }
    return map;
  }, [results]);

  const visibleResults = useMemo(
    () => (activeType === 'all' ? results : results.filter((r) => r.type === activeType)),
    [results, activeType]
  );

  const typeLabels: Record<string, string> = {
    all: 'All results',
    product: 'Products',
    category: 'Categories',
    article: 'Newsroom',
    innovation: 'Innovation',
    commitment: 'Commitments',
    page: 'Company & Pages',
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-[#202124]">
        Search About Zunify
      </h1>
      <p className="mt-3 text-base text-[#5F6368]">
        Find products across our categories, including DeepSocial and Zunify AI, alongside newsroom stories, research, and company resources.
      </p>

      {/* Search Box */}
      <div className="mt-8 relative">
        <Search
          className="w-5 h-5 text-[#5F6368] absolute left-5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <label htmlFor="global-search-page-input" className="sr-only">
          Search About Zunify
        </label>
        <input
          id="global-search-page-input"
          type="search"
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search products, categories, articles, or privacy commitments..."
          className="w-full pl-13 pr-5 py-4 text-base bg-white border border-[#DADCE0] rounded-full text-[#202124] focus:border-[#1A73E8] focus:outline-none shadow-xs"
        />
      </div>

      {/* Suggestions when empty */}
      {!input.trim() && (
        <div className="mt-8">
          <p className="text-xs font-semibold text-[#5F6368] mb-3">Popular searches</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setInput(term)}
                className="px-4 py-2 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-sm text-[#202124] hover:border-[#1A73E8] hover:text-[#1A73E8] transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Categorized Filter Tabs */}
      {input.trim() && results.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#DADCE0] pb-4">
          {Object.entries(typeLabels).map(([key, label]) => {
            const count = countsByType[key] ?? 0;
            if (key !== 'all' && count === 0) return null;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveType(key)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors tabular-nums ${
                  activeType === key
                    ? 'bg-[#202124] text-white'
                    : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Results List */}
      <div className="mt-8">
        {loading && <p className="text-sm text-[#5F6368]">Searching public catalog...</p>}

        {!loading && input.trim() && visibleResults.length === 0 && (
          <div className="p-10 rounded-3xl bg-[#F8F9FA] border border-[#DADCE0] text-center">
            <h2 className="font-display text-lg font-semibold text-[#202124]">
              No published results for “{input.trim()}”
            </h2>
            <p className="mt-2 text-sm text-[#5F6368]">
              Try searching for a product category like PDF, Image, Finance, Video, or Developer.
            </p>
          </div>
        )}

        {!loading && visibleResults.length > 0 && (
          <div className="divide-y divide-[#DADCE0] border-b border-[#DADCE0]">
            {visibleResults.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className="group py-5 flex items-start justify-between gap-4 hover:bg-[#F8F9FA]/60 px-2 -mx-2 rounded-xl transition-colors"
              >
                <div>
                  <p className="text-xs text-[#5F6368]">{item.meta}</p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#202124] group-hover:text-[#1A73E8]">
                    {highlightMatch(item.title, input)}
                  </h2>
                  <p className="mt-1 text-sm text-[#5F6368] leading-relaxed">
                    {highlightMatch(item.description, input)}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5F6368] group-hover:text-[#1A73E8] shrink-0 mt-2" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
