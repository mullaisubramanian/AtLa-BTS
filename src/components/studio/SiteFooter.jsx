import { Link } from 'react-router-dom';

export default function SiteFooter() {
  return (
    <footer className="st-footer">
      <div className="st-wrap">
        <div className="st-foot">
          <div>
            <Link to="/" className="st-brand" style={{ marginBottom: '14px' }}>
              <span className="st-mark" aria-hidden="true">a</span>
              AtLa
            </Link>
            <p style={{ color: 'var(--ink2)', fontSize: '15px', maxWidth: '300px' }}>
              Career Studio and Business Studio. Guts to Dream.
            </p>
          </div>
          <div>
            <h5>Career Studio</h5>
            <Link to="/careers/executive">Executive Studio</Link>
            <Link to="/careers/fresher">Fresher Studio</Link>
            <Link to="/careers#start">Free simulation</Link>
          </div>
          <div>
            <h5>Business Studio</h5>
            <Link to="/business#b-post">Post a problem</Link>
            <Link to="/business#b-solve">What we solve</Link>
            <Link to="/business#b-how">How it works</Link>
          </div>
          <div>
            <h5>Connect</h5>
            <a href="mailto:hello@atlabts.com">hello@atlabts.com</a>
            <a href="https://www.instagram.com/atla_bts/" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a href="https://www.linkedin.com/company/atla-bts/" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <Link to="/blog">Blog</Link>
            <Link to="/team">Team</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
        <div className="st-legal">
          <span>© AtLa/BTS · A brand of Atla Ventures · Coimbatore</span>
          <span>
            Career Studio programmes are certificate programmes, not university degrees. Placement is not guaranteed.
          </span>
        </div>
      </div>
    </footer>
  );
}
