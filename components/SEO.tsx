import React, { useEffect } from 'react';
import { Language } from '../types';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: string;
  lang?: Language;
  noindex?: boolean;
}

// 135 characters or less, leading with main value
const defaultDescriptionEn = "Book top-rated Pakistan tour packages to Hunza, Skardu, Kashmir & Swat with Safar-e-Parbat. Luxury transport & expert guides.";
const defaultDescriptionUr = "بہترین پاکستان ٹور پیکیجز بک کریں۔ ہنزہ، سکردو، سوات اور کشمیر کی سیر کریں۔";

const defaultKeywordsEn = "Pakistan tourism website, Pakistan tourism packages, Best tourism websites in Pakistan, Pakistan Tourism Development Corporation, Ministry of Tourism Pakistan, Pakistan Tourism Statistics, Pakistan tourism ranking in world, Hunza valley tour, Skardu tour, Kashmir travel packages, Swat valley trip, Northern Pakistan tourism, Khunjerab Pass, Safar-e-Parbat, Multan tours";
const defaultKeywordsUr = "پاکستان ٹور پیکیجز, ہنزہ ویلی ٹور, سکردو ٹور, کشمیر ٹریول پیکیجز, سوات ویلی, شمالی علاقہ جات, سفر پربت";

const defaultImage = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjXNfoOW8gkcMJT4oB8U9ek5VU99sbX8iN5Wexb90sxtida_FpqS5MKUeyMvyn29CQ0HPckkRVAcweYacBGuW6-AgKMiyEifswoBmrp17rS_6zZQcqCzPto3M1skyEW4EFpMTdUrKs-91Tv-ehgGdZw9vvoajqt0L58-PI3S60idcSSNmTBeuuPffrKph0/s1600/Saif-ul-malook%20Lake.jpg";

const PRODUCTION_ORIGIN = 'https://safareparbat.com';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`;
  const existing = Array.from(document.head.querySelectorAll<HTMLMetaElement>(selector));
  let target = existing[0];

  if (!target) {
    target = document.createElement('meta');
    target.setAttribute(attr, key);
    document.head.appendChild(target);
  } else {
    for (let i = 1; i < existing.length; i++) {
      existing[i].remove();
    }
  }

  target.setAttribute('content', content);
}

function syncCanonical(href: string | null) {
  const existing = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]'));

  if (!href) {
    existing.forEach((el) => el.remove());
    return;
  }

  let target = existing[0];
  if (!target) {
    target = document.createElement('link');
    target.setAttribute('rel', 'canonical');
    document.head.appendChild(target);
  } else {
    for (let i = 1; i < existing.length; i++) {
      existing[i].remove();
    }
  }

  target.setAttribute('href', href);
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  canonicalUrl,
  ogImage = defaultImage,
  ogType = 'website',
  lang = 'en',
  noindex = false,
}) => {
  const isUrdu = lang === 'ur';

  // 50-60 characters, main topic near the front
  const defaultTitle = isUrdu ? 'پاکستان ٹور پیکیجز: ہنزہ و سکردو | سفر پربت' : 'Pakistan Tour Packages: Hunza & Skardu | Safar-e-Parbat';
  const fullTitle = title ? (title.includes('Safar-e-Parbat') ? title : `${title} | Safar-e-Parbat`) : defaultTitle;

  // Concise description (<= 135 chars)
  const rawDescription = description || (isUrdu ? defaultDescriptionUr : defaultDescriptionEn);
  const metaDescription = rawDescription.length > 135 ? rawDescription.substring(0, 132) + '...' : rawDescription;

  const metaKeywords = keywords || (isUrdu ? defaultKeywordsUr : defaultKeywordsEn);

  // Normalize canonical origin so www/http/trailing-slash variations never cause duplicate canonical issues
  let currentOrigin = PRODUCTION_ORIGIN;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'safareparbat.com' || host === 'www.safareparbat.com') {
      currentOrigin = PRODUCTION_ORIGIN;
    } else {
      currentOrigin = window.location.origin;
    }
  }

  const normalizedPath = canonicalUrl
    ? (canonicalUrl.startsWith('http')
        ? canonicalUrl
        : `${currentOrigin}${canonicalUrl === '/' ? '/' : `${canonicalUrl.startsWith('/') ? '' : '/'}${canonicalUrl.replace(/\/+$/, '')}`}`)
    : (typeof window !== 'undefined'
        ? `${currentOrigin}${window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '')}`
        : `${currentOrigin}/`);

  const fullCanonical = normalizedPath;

  const robotsContent = noindex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

  useEffect(() => {
    if (typeof document === 'undefined') return;

    // 1. HTML attributes & single <title>
    document.documentElement.lang = lang;
    document.documentElement.dir = isUrdu ? 'rtl' : 'ltr';
    document.title = fullTitle;

    const titleEls = Array.from(document.head.querySelectorAll('title'));
    for (let i = 1; i < titleEls.length; i++) {
      titleEls[i].remove();
    }

    // 2. Remove any hreflang link tags on single-URL SPA routes to avoid conflicting/self-incompatible alternates
    document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((el) => el.remove());

    // 3. Enforce exactly ONE canonical URL (or none on noindex/404 pages)
    syncCanonical(noindex ? null : fullCanonical);

    // 4. Deduplicate and update core meta tags in place
    upsertMeta('name', 'description', metaDescription);
    upsertMeta('name', 'keywords', metaKeywords);
    upsertMeta('name', 'author', 'Safar-e-Parbat Travel & Tourism (SMC Private) Limited');
    upsertMeta('name', 'robots', robotsContent);

    // 5. Open Graph tags
    upsertMeta('property', 'og:site_name', 'Safar-e-Parbat Travel & Tourism');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', metaDescription);
    upsertMeta('property', 'og:url', fullCanonical);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:alt', title || 'Safar-e-Parbat Pakistan Tour');
    upsertMeta('property', 'og:locale', isUrdu ? 'ur_PK' : 'en_US');
    upsertMeta('property', 'og:locale:alternate', isUrdu ? 'en_US' : 'ur_PK');

    // 6. Twitter Card tags
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', metaDescription);
    upsertMeta('name', 'twitter:image', ogImage);

    // 7. Schema.org JSON-LD (single script node)
    const schemaOrgJSONLD = {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      "name": "Safar-e-Parbat Travel & Tourism (SMC Private) Limited",
      "alternateName": "سفرِ پربت",
      "url": PRODUCTION_ORIGIN,
      "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUK_9ZCdRlExTL1aNv63P2ncbFpEO60hL4XA&s",
      "description": metaDescription,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Kabirwala / Multan",
        "addressRegion": "Punjab",
        "postalCode": "58250",
        "addressCountry": "PK"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+92-333-4737025",
        "contactType": "customer service"
      },
      "areaServed": ["Pakistan", "International"],
      "priceRange": "PKR 22,500 - PKR 150,000"
    };

    const existingScripts = Array.from(document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'));
    let ldScript = existingScripts[0];
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    } else {
      for (let i = 1; i < existingScripts.length; i++) {
        existingScripts[i].remove();
      }
    }
    ldScript.textContent = JSON.stringify(schemaOrgJSONLD);
  }, [fullTitle, metaDescription, metaKeywords, robotsContent, fullCanonical, ogType, ogImage, title, lang, isUrdu, noindex]);

  return null;
};

export default SEO;
