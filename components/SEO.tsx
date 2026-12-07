import React from 'react';
import { Helmet } from 'react-helmet-async';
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

const defaultKeywordsEn = "Pakistan tour packages, Hunza valley tour, Skardu tour, Kashmir travel packages, Swat valley trip, Northern Pakistan tourism, Khunjerab Pass, Safar-e-Parbat, Multan tours";
const defaultKeywordsUr = "پاکستان ٹور پیکیجز, ہنزہ ویلی ٹور, سکردو ٹور, کشمیر ٹریول پیکیجز, سوات ویلی, شمالی علاقہ جات, سفر پربت";

const defaultImage = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjXNfoOW8gkcMJT4oB8U9ek5VU99sbX8iN5Wexb90sxtida_FpqS5MKUeyMvyn29CQ0HPckkRVAcweYacBGuW6-AgKMiyEifswoBmrp17rS_6zZQcqCzPto3M1skyEW4EFpMTdUrKs-91Tv-ehgGdZw9vvoajqt0L58-PI3S60idcSSNmTBeuuPffrKph0/s1600/Saif-ul-malook%20Lake.jpg";

const PRODUCTION_ORIGIN = 'https://safareparbat.com';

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

  // Schema.org structured data JSON-LD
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

  const robotsContent = noindex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

  return (
    <Helmet>
      {/* Basic HTML Meta Tags */}
      <html lang={lang} dir={isUrdu ? 'rtl' : 'ltr'} />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <meta name="author" content="Safar-e-Parbat Travel & Tourism (SMC Private) Limited" />
      <meta name="robots" content={robotsContent} />

      {/* Canonical URL */}
      {!noindex && <link rel="canonical" href={fullCanonical} />}

      {/* Hreflang Tags for Multilingual SEO pointing to current page canonical */}
      {!noindex && <link rel="alternate" hrefLang="en" href={fullCanonical} />}
      {!noindex && <link rel="alternate" hrefLang="ur" href={fullCanonical} />}
      {!noindex && <link rel="alternate" hrefLang="x-default" href={fullCanonical} />}

      {/* Open Graph (Facebook / WhatsApp / LinkedIn) */}
      <meta property="og:site_name" content="Safar-e-Parbat Travel & Tourism" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={title || "Safar-e-Parbat Pakistan Tour"} />
      <meta property="og:locale" content={isUrdu ? 'ur_PK' : 'en_US'} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />

      {/* Schema.org JSON-LD */}
      <script type="application/ld+json">
        {JSON.stringify(schemaOrgJSONLD)}
      </script>
    </Helmet>
  );
};

export default SEO;
