import { Link, useNavigate } from 'react-router-dom';
import { SCENES } from '../../illustrations/scenes';

export default function FrontDoor() {
  const navigate = useNavigate();

  const handleCardKeyDown = (e, to) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <section className="st-gate">
      <div className="st-wrap" style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div className="st-gate-top">
          <h1>
            What brings you to <span className="st-serif">AtLa Business Studio?</span>
          </h1>
          <p>Two studios, two different services. Pick yours. You&apos;ll only see what&apos;s meant for you.</p>
        </div>

        <div className="st-doors">
          <div
            className="st-door b"
            role="link"
            tabIndex={0}
            aria-label="For businesses — Business Studio"
            onClick={(e) => {
              if (e.target.closest('a')) return;
              navigate('/business');
            }}
            onKeyDown={(e) => handleCardKeyDown(e, '/business')}
          >
            <div className="st-aud">
              <span className="st-aud-t">For businesses</span>
              <span className="st-aud-s">Business Studio</span>
            </div>
            <h2>
              Got a business problem? <span className="st-serif">We bring the team.</span>
            </h2>
            <p>
              Sales stuck, marketing not working, AI not started, manual work everywhere. Post the problem. AtLa
              assembles the team and solves it.
            </p>
            <div className="st-acts">
              <Link to="/business#b-post" className="st-btn w">
                Post a problem →
              </Link>
              <Link to="/business#b-how" className="st-btn o">
                How it works
              </Link>
            </div>
            <div className="st-tags">
              <span>AI adoption</span>
              <span>Automation</span>
              <span>Marketing</span>
              <span>Sales</span>
              <span>New systems</span>
            </div>
            <div className="st-pic">
              <svg
                viewBox="0 0 800 500"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: SCENES.bizA() }}
              />
            </div>
          </div>

          <div
            className="st-door c"
            role="link"
            tabIndex={0}
            aria-label="For your job — Career Studio"
            onClick={(e) => {
              if (e.target.closest('a')) return;
              navigate('/careers');
            }}
            onKeyDown={(e) => handleCardKeyDown(e, '/careers')}
          >
            <div className="st-aud">
              <span className="st-aud-t">For your job</span>
              <span className="st-aud-s">Career Studio</span>
            </div>
            <h2>
              Nobody&apos;s hiring your marksheet. <span className="st-serif">Build the skill.</span>
            </h2>
            <p>
              Working and want to grow, or graduated and need a job? Skip the two-year detour. Get skilled on real
              business problems.
            </p>
            <div className="st-acts">
              <Link to="/careers/executive" className="st-btn pri">
                Executive Studio →
              </Link>
              <Link to="/careers/fresher" className="st-btn sec">
                Fresher Studio →
              </Link>
            </div>
            <div className="st-tags">
              <span>Working professionals</span>
              <span>UG / PG graduates</span>
              <span>MBA students</span>
            </div>
            <div className="st-pic">
              <svg
                viewBox="0 0 800 500"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: SCENES.execA() }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
