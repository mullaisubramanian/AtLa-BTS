import { useEffect, useRef, useState } from 'react';
import Seo from '../components/Seo';
import StudioSvgDefs from '../components/studio/StudioSvgDefs';
import BusinessTimeline from '../components/studio/BusinessTimeline';
import BusinessHero from '../components/studio/BusinessHero';
import AtlaLayer from '../components/studio/AtlaLayer';
import ProblemPicker from '../components/studio/ProblemPicker';
import { useRevealObserver } from '../components/studio/useRevealObserver';
import { SCENES } from '../illustrations/scenes';
import { Link } from 'react-router-dom';

export default function BusinessStudioPage() {
  const rootRef = useRef(null);
  const companyInputRef = useRef(null);
  const [area, setArea] = useState('Sales');

  useRevealObserver(rootRef, 'biz');

  useEffect(() => {
    document.body.classList.add('is-studio');
    return () => document.body.classList.remove('is-studio');
  }, []);

  const handlePickProblem = (selectedArea) => {
    setArea(selectedArea);
    const el = document.getElementById('b-post');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      companyInputRef.current?.focus({ preventScroll: true });
    }, 600);
  };

  const scrollToPost = (e) => {
    e.preventDefault();
    const el = document.getElementById('b-post');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      companyInputRef.current?.focus({ preventScroll: true });
    }, 600);
  };

  return (
    <div className="studio-app" data-mode="biz" ref={rootRef}>
      <Seo
        title="Business Studio | Post a problem, AtLa brings the team"
        description="Sales stuck, marketing not working, AI you haven't started, manual work everywhere. Post the problem: AtLa assembles the team and solves it for you."
        path="/business"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Business Studio', path: '/business' },
        ]}
      />
      <StudioSvgDefs />

      <div className="st-xban c">
        <div className="st-wrap">
          Looking to grow your own career? <Link to="/careers">Go to Career Studio →</Link>
        </div>
      </div>

      <BusinessTimeline />

      <BusinessHero area={area} onAreaChange={setArea} companyInputRef={companyInputRef} />

      <section className="st-bsec" id="b-solve" style={{ scrollMarginTop: '72px' }}>
        <div className="st-wrap">
          <div className="st-shead st-bshead st-rv" style={{ marginBottom: '28px' }}>
            <span className="st-num">THE DIFFERENCE</span>
            <div>
              <h2>
                Same business. <span className="st-serif">Different week.</span>
              </h2>
              <p>Drag the AtLa layer across a stretched, short-staffed business.</p>
            </div>
          </div>

          <div className="st-rv">
            <AtlaLayer
              beforeSvg={SCENES.bizB()}
              afterSvg={SCENES.bizA()}
              labels={['Short-staffed', 'With the AtLa team']}
            />
          </div>

          <ProblemPicker onPickProblem={handlePickProblem} />
        </div>
      </section>

      <section className="st-final b" style={{ paddingTop: '40px' }}>
        <div className="st-wrap">
          <h2 className="st-rv">
            You run the business.
            <br />
            <span className="st-serif">We fix what&apos;s slowing it.</span>
          </h2>
          <p className="st-rv">One problem statement is all it takes to start.</p>
          <div className="st-cta st-rv">
            <a href="#b-post" className="st-btn ind" onClick={scrollToPost}>
              Post a problem
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
