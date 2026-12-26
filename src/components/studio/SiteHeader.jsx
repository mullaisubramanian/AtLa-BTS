import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function getModeFromPath(pathname) {
  if (pathname.startsWith('/business')) return 'biz';
  if (pathname.startsWith('/careers')) return 'career';
  return 'home';
}

export default function SiteHeader() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const mode = getModeFromPath(pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const scrollToHash = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="st-header" data-mode={mode}>
      <div className="st-wrap st-nav">
        <div className="st-nl">
          <Link to="/" className="st-brand" aria-label="AtLa home">
            <span className="st-mark" aria-hidden="true">a</span>
            <span className="t">AtLa</span>
          </Link>
          <div className="st-mode" role="tablist" aria-label="Choose a studio">
            <Link
              to="/business"
              data-m="biz"
              role="tab"
              aria-selected={mode === 'biz'}
            >
              For business
            </Link>
            <Link
              to="/careers"
              data-m="career"
              role="tab"
              aria-selected={mode === 'career'}
            >
              For jobs
            </Link>
          </div>
        </div>

        {(mode === 'career' || mode === 'biz') && (
          <nav
            className={`st-menu${menuOpen ? ' open' : ''}`}
            aria-label={mode === 'biz' ? 'Business Studio navigation' : 'Career Studio navigation'}
          >
            {mode === 'career' && (
              <>
                <Link to="/careers/executive" onClick={() => setMenuOpen(false)}>
                  Executive
                </Link>
                <Link to="/careers/fresher" onClick={() => setMenuOpen(false)}>
                  Fresher
                </Link>
                <a
                  href="#start"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToHash('start');
                  }}
                >
                  Free simulation
                </a>
              </>
            )}
            {mode === 'biz' && (
              <>
                <a
                  href="#b-solve"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToHash('b-solve');
                  }}
                >
                  What we solve
                </a>
                <a
                  href="#b-how"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToHash('b-how');
                  }}
                >
                  How it works
                </a>
              </>
            )}
          </nav>
        )}

        <div className="st-nr">
          {mode === 'career' && (
            <a
              href="#start"
              className="st-btn pri"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash('start');
              }}
            >
              Apply
            </a>
          )}
          {mode === 'biz' && (
            <a
              href="#b-post"
              className="st-btn ind"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash('b-post');
              }}
            >
              Post a problem
            </a>
          )}
          {(mode === 'career' || mode === 'biz') && (
            <button
              type="button"
              className="st-burger"
              aria-label={menuOpen ? 'Close menu' : 'Menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0d1f22"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 8h16M4 16h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
