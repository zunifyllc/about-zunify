import { useEffect } from 'react';

interface MetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  ogImage?: string;
  ogType?: string;
  robots?: string;
  jsonLd?: Record<string, unknown> | null;
}

const SITE_ORIGIN = 'https://' + 'about.zunify.site';

export function useDocumentMeta({
  title,
  description,
  canonicalPath,
  keywords,
  ogImage,
  ogType,
  robots,
  jsonLd,
}: MetaOptions): void {
  const keywordsKey = keywords?.join(', ') ?? '';

  useEffect(() => {
    document.title = title;

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', description);
    if (keywordsKey) setMeta('name', 'keywords', keywordsKey);
    if (robots) setMeta('name', 'robots', robots);
    if (ogType) setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    if (ogImage) {
      const absoluteImg = /^https?:\/\//i.test(ogImage)
        ? ogImage
        : `${SITE_ORIGIN}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`;
      setMeta('property', 'og:image', absoluteImg);
      setMeta('name', 'twitter:image', absoluteImg);
    }

    if (canonicalPath) {
      const canonicalUrl = `${SITE_ORIGIN}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonicalUrl);
      setMeta('property', 'og:url', canonicalUrl);
    }

    const existingScript = document.getElementById('zunify-dynamic-jsonld');
    if (jsonLd) {
      const script = existingScript ?? document.createElement('script');
      script.id = 'zunify-dynamic-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, keywordsKey, ogImage, ogType, robots, jsonLd]);
}
