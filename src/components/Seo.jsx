import { Helmet } from 'react-helmet-async';

export const SITE_URL = 'https://www.atlabts.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

const BASE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'AtLa/BTS',
  url: SITE_URL,
  email: 'hello@atlabts.com',
  logo: `${SITE_URL}/logo.png`,
  image: DEFAULT_OG_IMAGE,
  areaServed: [
    { '@type': 'City', name: 'Coimbatore' },
    { '@type': 'State', name: 'Tamil Nadu' },
    { '@type': 'Country', name: 'India' },
  ],
  sameAs: [
    'https://www.instagram.com/atla_bts/',
    'https://www.linkedin.com/company/atla-bts/',
  ],
};

export default function Seo({
  title,
  description,
  path = '/',
  image = '',
  type = 'website',
  breadcrumbs = null,
  extraSchema = null,
  noIndex = false,
}) {
  const normalizedPath = path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const resolvedImage = image && /^https?:\/\//i.test(image) ? image : DEFAULT_OG_IMAGE;
  const isDefaultImage = resolvedImage === DEFAULT_OG_IMAGE;

  const schemas = [BASE_SCHEMA];

  if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: `${SITE_URL}${item.path === '/' ? '/' : item.path}`,
      })),
    });
  }

  if (Array.isArray(extraSchema)) {
    schemas.push(...extraSchema);
  } else if (extraSchema) {
    schemas.push(extraSchema);
  }

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <link rel="canonical" href={canonicalUrl} />
      )}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="AtLa/BTS" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={resolvedImage} />
      {isDefaultImage && <meta property="og:image:width" content="1200" />}
      {isDefaultImage && <meta property="og:image:height" content="630" />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedImage} />
      {!noIndex && (
        <script type="application/ld+json">{JSON.stringify(schemas)}</script>
      )}
    </Helmet>
  );
}
