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
}

// 135 characters or less, leading with main value
const defaultDescriptionEn = "Book top-rated Pakistan tour packages. Explore Hunza, Skardu, Swat & Kashmir with expert guides & luxury transport.";
const defaultDescriptionUr = "بہترین پاکستان ٹور پیکیجز بک کریں۔ ہنزہ، سکردو، سوات اور کشمیر کی سیر کریں۔";

const defaultKeywordsEn = "Pakistan tour packages, Hunza valley tour, Skardu tour, Kashmir travel packages, Swat valley trip, Northern Pakistan tourism, Khunjerab Pass, Safar-e-Parbat, Multan tours";
const defaultKeywordsUr = "پاکستان ٹور پیکیجز, ہنزہ ویلی ٹور, سکردو ٹور, کشمیر ٹریول پیکیجز, سوات ویلی, شمالی علاقہ جات, سفر پربت";

const defaultImage = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjXNfoOW8gkcMJT4oB8U9ek5VU99sbX8iN5Wexb90sxtida_FpqS5MKUeyMvyn29CQ0HPckkRVAcweYacBGuW6-AgKMiyEifswoBmrp17rS_6zZQcqCzPto3M1skyEW4EFpMTdUrKs-91Tv-ehgGdZw9vvoajqt0L58-PI3S60idcSSNmTBeuuPffrKph0/s1600/Saif-ul-malook%20Lake.jpg";

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  canonicalUrl,
  ogImage = defaultImage,
  ogType = 'website',
  lang = 'en'
}) => {
  const isUrdu = lang === 'ur';

  // Exactly 50-60 characters, main topic near the front
  const defaultTitle = isUrdu ? 'پاکستان ٹور پیکیجز: ہنزہ و سکردو | سفر پربت' : 'Pakistan Tour Packages: Hunza & Skardu | Safar-e-Parbat';
  const fullTitle = title ? (title.includes('Safar-e-Parbat') ? title : `${title} | Safar-e-Parbat`) : defaultTitle;
  
  // Concise description (<= 135 chars)
  const rawDescription = description || (isUrdu ? defaultDescriptionUr : defaultDescriptionEn);
  const metaDescription = rawDescription.length > 135 ? rawDescription.substring(0, 132) + '...' : rawDescription;
  
  const metaKeywords = keywords || (isUrdu ? defaultKeywordsUr : defaultKeywordsEn);

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://safareparbat.com';
  const fullCanonical = canonicalUrl 
    ? (canonicalUrl.startsWith('http') ? canonicalUrl : `${currentOrigin}${canonicalUrl.startsWith('/') ? '' : '/'}${canonicalUrl}`)
    : (typeof window !== 'undefined' ? window.location.href : currentOrigin);

  // Schema.org structured data JSON-LD
  const schemaOrgJSONLD = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Safar-e-Parbat Travel & Tourism (SMC Private) Limited",
    "alternateName": "سفرِ پربت",
    "url": currentOrigin,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUK_9ZCdRlExTL1aNv63P2ncbFpEO60hL4XA&s",
    "description": metaDescription,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Multan / Islamabad",
      "addressRegion": "Punjab",
      "addressCountry": "PK"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+92-300-0000000",
      "contactType": "customer service"
    },
    "areaServed": ["Pakistan", "International"],
    "priceRange": "PKR 15,000 - PKR 500,000"
  };

  return (
    <Helmet>
      {/* Basic HTML Meta Tags */}
      <html lang={lang} dir={isUrdu ? 'rtl' : 'ltr'} />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <meta name="author" content="Safar-e-Parbat Travel & Tourism (SMC Private) Limited" />
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={fullCanonical} />

      {/* Hreflang Tags for Multilingual SEO */}
      <link rel="alternate" hrefLang="en" href={`${currentOrigin}/`} />
      <link rel="alternate" hrefLang="ur" href={`${currentOrigin}/`} />
      <link rel="alternate" hrefLang="x-default" href={`${currentOrigin}/`} />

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
