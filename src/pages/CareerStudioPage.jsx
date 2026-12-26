import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Seo from '../components/Seo';
import StudioSvgDefs from '../components/studio/StudioSvgDefs';
import CareerHero from '../components/studio/CareerHero';
import TrackCards from '../components/studio/TrackCards';
import CareerRoad from '../components/studio/CareerRoad';
import AtlaLayer from '../components/studio/AtlaLayer';
import StartCards from '../components/studio/StartCards';
import CareerInterestModal from '../components/studio/CareerInterestModal';
import { useRevealObserver } from '../components/studio/useRevealObserver';
import { CAREER_TRACKS } from '../data/studio';
import { SCENES } from '../illustrations/scenes';

export default function CareerStudioPage({ initialTrack = 'exec', scrollToRoad = false }) {
  const rootRef = useRef(null);
  const { hash } = useLocation();
  const [track, setTrack] = useState(initialTrack);
  const [modalInterest, setModalInterest] = useState(null); // null | 'simulation' | 'entrance_test'
  const handleCloseModal = useCallback(() => setModalInterest(null), []);

  useRevealObserver(rootRef, track);

  useEffect(() => {
    document.body.classList.add('is-studio');
    return () => document.body.classList.remove('is-studio');
  }, []);

  useEffect(() => {
    setTrack(initialTrack);
  }, [initialTrack]);

  useEffect(() => {
    if (!scrollToRoad || hash) return undefined;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('career');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [scrollToRoad, initialTrack, hash]);

  const handleSelectTrack = (nextTrack) => {
    setTrack(nextTrack);
    const el = document.getElementById('career');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const trackData = CAREER_TRACKS[track];
  const seoPath =
    scrollToRoad && initialTrack === 'exec'
      ? '/careers/executive'
      : scrollToRoad && initialTrack === 'fresh'
        ? '/careers/fresher'
        : '/careers';
  const defaultModalTrack = track === 'exec' ? 'executive' : track === 'fresh' ? 'fresher' : 'not_sure';

  return (
    <div className="studio-app" data-mode="career" ref={rootRef}>
      <Seo
        title="Career Studio | Nobody's hiring your marksheet"
        description="They hire people who can already do the work. At AtLa Career Studio you build job-ready skills on real business problems, in months, not years."
        path={seoPath}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Career Studio', path: '/careers' },
        ]}
      />
      <StudioSvgDefs />

      <div className="st-xban" id="careers">
        <div className="st-wrap">
          Running a business? Business Studio is a separate service.{' '}
          <Link to="/business">Post your problem here →</Link>
        </div>
      </div>

      <CareerHero onSelectTrack={handleSelectTrack} />

      <TrackCards onSelectTrack={handleSelectTrack} />

      <section id="career" style={{ paddingTop: '20px', scrollMarginTop: '60px' }}>
        <div className="st-wrap">
          <div className="st-shead st-rv">
            <span className="st-num">THE FORK</span>
            <div>
              <h2>
                Stuck isn&apos;t a <span className="st-serif">job title.</span>
              </h2>
              <p>Every career reaches a fork. One road keeps you where you are. The other one needs skill.</p>
            </div>
          </div>

          <div className="st-tabs st-rv" role="tablist" aria-label="Career track">
            <button
              type="button"
              role="tab"
              aria-selected={track === 'exec'}
              className={track === 'exec' ? 'on' : undefined}
              onClick={() => setTrack('exec')}
            >
              Executive Studio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={track === 'fresh'}
              className={track === 'fresh' ? 'on' : undefined}
              onClick={() => setTrack('fresh')}
            >
              Fresher Studio
            </button>
          </div>

          <CareerRoad track={track} />

          <div className="st-layer-h st-rv">
            <h3>
              Now bring in the <span className="st-serif" style={{ color: 'var(--tq)' }}>AtLa layer.</span>
            </h3>
            <p>Drag the AtLa layer across the picture. Drag it back to see where you&apos;d still be.</p>
          </div>

          <div className="st-rv">
            <AtlaLayer
              key={track}
              beforeSvg={SCENES[`${track}B`]()}
              afterSvg={SCENES[`${track}A`]()}
              labels={trackData.lab}
            />
          </div>

          <div className="st-det st-rv" id="det">
            {trackData.det.map((item, i) => (
              <div key={item.heading}>
                <h5>{item.heading}</h5>
                <p dangerouslySetInnerHTML={{ __html: item.html }} />
                {i === 1 && trackData.chips && (
                  <div className="st-chips">
                    {trackData.chips.map((chip) => (
                      <span key={chip}>{chip}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <StartCards onOpenInterest={(type) => setModalInterest(type)} />

      <section className="st-final">
        <div className="st-wrap">
          <h2 className="st-rv">
            Got the guts
            <br />
            to <span className="st-serif">dream?</span>
          </h2>
          <p className="st-rv">Then stop waiting for a degree to make you ready.</p>
          <div className="st-cta st-rv">
            <button type="button" className="st-btn pri" onClick={() => handleSelectTrack('exec')}>
              Executive Studio
            </button>
            <button type="button" className="st-btn sec" onClick={() => handleSelectTrack('fresh')}>
              Fresher Studio
            </button>
          </div>
        </div>
      </section>

      <CareerInterestModal
        interest={modalInterest}
        defaultTrack={defaultModalTrack}
        onClose={handleCloseModal}
      />
    </div>
  );
}
