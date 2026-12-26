import { useEffect, useRef } from 'react';
import Seo, { SITE_URL } from '../components/Seo';
import StudioSvgDefs from '../components/studio/StudioSvgDefs';
import FrontDoor from '../components/studio/FrontDoor';

const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'AtLa Business Studio',
  alternateName: 'AtLa/BTS',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  email: 'hello@atlabts.com',
  description:
    'AtLa Business Studio has two services: Business Studio, where businesses post a problem and AtLa assembles a team to solve it, and Career Studio, which builds job-ready skills for working professionals (Executive Studio) and freshers (Fresher Studio).',
  areaServed: 'India',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Coimbatore',
    addressRegion: 'Tamil Nadu',
  },
  sameAs: [
    'https://www.instagram.com/atla_bts/',
    'https://www.linkedin.com/company/atla-bts/',
  ],
};

export default function FrontDoorPage() {
  const rootRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('is-studio');
    return () => document.body.classList.remove('is-studio');
  }, []);

  return (
    <div className="studio-app" data-mode="home" ref={rootRef}>
      <Seo
        title="AtLa Business Studio | For businesses and for your job"
        description="Two studios, two different services. Business Studio brings an assembled expert team to solve your business problem. Career Studio builds job-ready skills on real business problems."
        path="/"
        extraSchema={ORGANIZATION_SCHEMA}
      />
      <StudioSvgDefs />
      <FrontDoor />
    </div>
  );
}
