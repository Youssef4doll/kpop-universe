// SEO component for better search engine optimization
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  price?: number;
  currency?: string;
  availability?: 'in_stock' | 'out_of_stock';
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'VANGUARD® | Modern Apparel & Streetwear',
  description = 'Define your form with VANGUARD. Shop the latest collection of premium men\'s apparel.',
  keywords = 'VANGUARD, streetwear, premium apparel, modern menswear, online clothing store',
  image = 'https://i.imgur.com/PIs4bmX.png',
  url = window.location.href,
  type = 'website',
  price,
  currency = 'TND',
  availability,
}) => {
  const fullTitle = title.includes('VANGUARD') ? title : `${title} | VANGUARD®`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="VANGUARD®" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Product-specific meta tags */}
      {type === 'product' && price && (
        <>
          <meta property="product:price:amount" content={price.toString()} />
          <meta property="product:price:currency" content={currency} />
          {availability && (
            <meta property="product:availability" content={availability} />
          )}
        </>
      )}

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': type === 'product' ? 'Product' : 'WebSite',
          name: fullTitle,
          description,
          image,
          url,
          ...(type === 'product' && price && {
            offers: {
              '@type': 'Offer',
              price,
              priceCurrency: currency,
              availability: availability === 'in_stock' 
                ? 'https://schema.org/InStock' 
                : 'https://schema.org/OutOfStock',
            },
          }),
        })}
      </script>
    </Helmet>
  );
};