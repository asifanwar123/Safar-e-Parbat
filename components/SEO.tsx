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

// Google standard length descriptions (120-160 chars)
const defaultDescriptionEn = "Discover Pakistan with Safar-e-Parbat. Book luxury and budget tour packages to Hunza, Skardu, Kashmir, and Swat with DTS & SECP registration.";
const defaultDescriptionUr = "سفرِ پربت کے ساتھ پاکستان دریافت کریں۔ ہنزہ، سکردو، کشمیر اور سوات کے لیے پرتعیش ٹور پیکیجز بک کریں۔ ڈی ٹی ایس اور ایس ای سی پی رجسٹرڈ۔";

const defaultKeywordsEn = "Pakistan tour packages, Kashmir tours, China Border tour, Khunjerab Pass trip, Hunza valley tour, Skardu tour package, Swat valley tourism, Northern Pakistan tours";
const defaultKeywordsUr = "پاکستان ٹور پیکیجز, کشمیر ٹور, ہنزہ ویلی ٹور, سکردو ٹور پیکیج, سوات ویلی ٹورز, شمالی علاقہ جات";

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

  // Google standard title length (30-60 characters)
  const siteName = isUrdu ? 'سفر پربت - ٹورازم' : 'Safar-e-Parbat | Pakistan Tours';
  const fullTitle = title ? `${title} | Safar-e-Parbat` : siteName;
  
  // Ensure description length is optimal (120-160 chars)
  const rawDescription = description || (isUrdu ? defaultDescriptionUr : defaultDescriptionEn);
  const metaDescription = rawDescription.length > 160 ? rawDescription.substring(0, 157) + '...' : rawDescription;
  
  const metaKeywords = keywords || (isUrdu ? defaultKeywordsUr : defaultKeywordsEn);

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://safar-e-parbat.ai.studio';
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
      <link rel="alternate" hreflang="en" href={`${currentOrigin}/`} />
      <link rel="alternate" hreflang="ur" href={`${currentOrigin}/`} />
      <link rel="alternate" hreflang="x-default" href={`${currentOrigin}/`} />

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
