import { useEffect, useRef } from 'react';
import Seo from '../components/Seo';
import StudioSvgDefs from '../components/studio/StudioSvgDefs';
import FrontDoor from '../components/studio/FrontDoor';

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
      />
      <StudioSvgDefs />
      <FrontDoor />
    </div>
  );
}
