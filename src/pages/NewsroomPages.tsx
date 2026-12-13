import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Rss } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ProductIcon } from '../components/ProductIcon';

export const NewsListPage: React.FC<{ mode?: 'all' | 'press' | 'category' }> = ({
  mode = 'all',
}) => {
  const { slug: categorySlug } = useParams<{ slug: string }>();
  const { articles } = useZunify();

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of articles) {
      map.set(a.categorySlug, a.categoryName);
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [articles]);

  const filtered = useMemo(() => {
    if (mode === 'press') return articles.filter((a) => a.isPressRelease);
    if (mode === 'category' && categorySlug) {
      return articles.filter((a) => a.categorySlug === categorySlug);
    }
    return articles;
  }, [articles, mode, categorySlug]);

  const activeCategoryName = categories.find((c) => c.slug === categorySlug)?.name;

  useDocumentMeta({
    title:
      mode === 'press'
        ? 'Press & Media Releases — About Zunify'
        : activeCategoryName
          ? `${activeCategoryName} — About Zunify Newsroom`
          : 'Newsroom — About Zunify',
    description: 'Official announcements, product milestones, engineering stories, and press releases from Zunify LLC.',
    canonicalPath:
      mode === 'press'
        ? '/press'
        : mode === 'category' && categorySlug
          ? `/news/category/${categorySlug}`
          : '/news',
  });

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DADCE0]">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1A73E8] mb-2">About Zunify Newsroom</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
            {mode === 'press'
              ? 'Press releases'
              : activeCategoryName
                ? activeCategoryName
                : 'Latest from Zunify'}
          </h1>
          <p className="mt-3 text-lg text-[#5F6368]">
            Official company updates, engineering notes, and product announcements.
          </p>
        </div>
        <a
          href="/feed.xml"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DADCE0] text-sm font-medium text-[#202124] hover:border-[#1A73E8] hover:text-[#1A73E8] whitespace-nowrap self-start sm:self-auto"
        >
          <Rss className="w-4 h-4" />
          <span>RSS Feed</span>
        </a>
      </div>

      {/* Category Links */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          to="/news"
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            mode === 'all'
              ? 'bg-[#202124] text-white'
              : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
          }`}
        >
          All stories
        </Link>
        <Link
          to="/press"
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            mode === 'press'
              ? 'bg-[#202124] text-white'
              : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
          }`}
        >
          Press releases
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            to={`/news/category/${cat.slug}`}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              mode === 'category' && categorySlug === cat.slug
                ? 'bg-[#202124] text-white'
                : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Article Grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 p-12 rounded-3xl bg-[#F8F9FA] border border-[#DADCE0] text-center">
          <h2 className="font-display text-xl font-semibold text-[#202124]">No articles published here yet</h2>
          <p className="mt-2 text-sm text-[#5F6368]">Check back soon or browse all Newsroom stories.</p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          {filtered.map((article) => (
            <Link key={article.id} to={`/news/${article.slug}`} className="group flex flex-col">
              <div className="aspect-[16/9] rounded-3xl overflow-hidden border border-[#DADCE0] bg-[#F8F9FA]">
                <img
                  src={article.featuredImage}
                  alt={article.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5F6368]">
                <span className="font-medium text-[#1A73E8]">{article.categoryName}</span>
                {article.isPressRelease && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Press Release</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>
                  {article.publishedAt
                    ? new Date(article.publishedAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Published'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{article.readingTimeMinutes} min read</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors leading-snug">
                {article.title}
              </h2>
              <p className="mt-2.5 text-sm text-[#5F6368] leading-relaxed">{article.excerpt}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { articles, products } = useZunify();
  const article = useMemo(() => articles.find((a) => a.slug === slug), [articles, slug]);

  const relatedProducts = useMemo(
    () => (article ? products.filter((p) => article.relatedProductSlugs.includes(p.slug)) : []),
    [article, products]
  );

  const sanitizedHtml = useMemo(
    () => (article ? DOMPurify.sanitize(article.contentHtml) : ''),
    [article]
  );

  useDocumentMeta({
    title: article?.seoTitle || 'Article Not Found — About Zunify',
    description: article?.seoDescription || 'About Zunify Newsroom article.',
    canonicalPath: article ? `/news/${article.slug}` : '/news',
    jsonLd: article
      ? {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt ?? article.updatedAt,
          dateModified: article.updatedAt,
          author: { '@type': 'Organization', name: article.authorName },
          publisher: { '@type': 'Organization', name: 'Zunify LLC' },
        }
      : null,
  });

  if (!article) {
    return (
      <div className="max-w-[820px] mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#202124]">Article not found</h1>
        <Link
          to="/news"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#1A73E8] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Newsroom
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-[860px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <Link
        to="/news"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] hover:underline mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Newsroom</span>
      </Link>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5F6368]">
        <Link to={`/news/category/${article.categorySlug}`} className="font-medium text-[#1A73E8] hover:underline">
          {article.categoryName}
        </Link>
        <span aria-hidden="true">·</span>
        <span>
          {article.publishedAt
            ? new Date(article.publishedAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Published'}
        </span>
        <span aria-hidden="true">·</span>
        <span>{article.readingTimeMinutes} min read</span>
      </div>

      <h1 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#202124] leading-[1.12]">
        {article.title}
      </h1>

      <p className="mt-5 text-xl text-[#5F6368] leading-relaxed">{article.excerpt}</p>

      <div className="mt-6 pb-8 border-b border-[#DADCE0] text-sm text-[#5F6368]">
        By <strong className="text-[#202124]">{article.authorName}</strong> · {article.authorRole}
      </div>

      <div className="mt-8 rounded-3xl overflow-hidden border border-[#DADCE0] aspect-[16/9]">
        <img
          src={article.featuredImage}
          alt={article.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <div
        className="mt-10 editorial-prose text-base sm:text-lg"
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />

      {article.tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-[#DADCE0] text-xs text-[#5F6368]">
          Topics: {article.tags.join(' · ')}
        </div>
      )}

      {relatedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#DADCE0]">
          <h2 className="font-display text-xl font-semibold text-[#202124] mb-5">
            Products mentioned in this story
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedProducts.map((p) => (
              <Link
                key={p.id}
                to={`/products/${p.slug}`}
                className="group p-4 rounded-2xl border border-[#DADCE0] hover:border-[#1A73E8]/50 flex items-center gap-3"
              >
                <ProductIcon
                  iconKey={p.iconKey}
                  accentColor={p.accentColor}
                  secondaryColor={p.secondaryColor}
                  name={p.name}
                  size="sm"
                />
                <span className="font-display text-sm font-semibold text-[#202124] group-hover:text-[#1A73E8]">
                  {p.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
