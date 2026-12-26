import { useCallback, useEffect, useRef, useState } from 'react';
import { CAREER_TRACKS } from '../../data/studio';
import { person } from '../../illustrations/primitives';
import { useReducedMotion } from '../../lib/useReducedMotion';

const PC = 'M60 300 L480 300';
const PU = 'M480 300 C610 300 640 120 800 112 S990 86 1060 80';
const PL = 'M480 300 C610 300 650 360 800 366 S990 382 1060 386';
const LO = {
  c0: [0, -44, 'middle'],
  c1: [0, -44, 'middle'],
  c2: [0, 42, 'middle'],
  g0: [22, 4, 'start'],
  g1: [0, 42, 'middle'],
  g2: [14, -46, 'end'],
  s0: [0, 42, 'middle'],
  s1: [0, 42, 'middle'],
  s2: [14, -46, 'end'],
};
const FR_ = [0.3, 0.62, 0.95];

export default function CareerRoad({ track }) {
  const reduced = useReducedMotion();
  const data = CAREER_TRACKS[track];

  const roadRef = useRef(null);
  const svgRef = useRef(null);
  const pCRef = useRef(null);
  const pURef = useRef(null);
  const pLRef = useRef(null);
  const travRef = useRef(null);

  const tokenRef = useRef(0);
  const stateRef = useRef('idle');
  const pendingRef = useRef(null);
  const visibleRef = useRef(false);
  const dragRef = useRef(false);

  const [phase, setPhase] = useState('idle'); // idle | walk | fork | go | done
  const [choice, setChoice] = useState(null); // null | 'g' | 's'
  const [hoverRoad, setHoverRoad] = useState(null); // null | 'g' | 's'
  const [hint, setHint] = useState({ text: 'Walking to the fork…', wait: true });
  const [resultText, setResultText] = useState('Tap a road, or drag him up or down at the fork.');
  const [litNodes, setLitNodes] = useState({});
  const [branchPoints, setBranchPoints] = useState(() => ({
    c0: [150, 300],
    c1: [320, 300],
    c2: [480, 300],
    g0: [638, 184],
    g1: [810, 110],
    g2: [1030, 82],
    s0: [646, 344],
    s1: [812, 368],
    s2: [1030, 384],
  }));

  const placeAt = useCallback((pathEl, len) => {
    if (!pathEl || !travRef.current) return;
    const pt = pathEl.getPointAtLength(len);
    travRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y + 6})`);
  }, []);

  const travel = useCallback(
    (pathEl, dur, onProgress) => {
      if (!pathEl) return Promise.resolve(false);
      const myToken = tokenRef.current;
      const totalLen = pathEl.getTotalLength();

      if (reduced) {
        placeAt(pathEl, totalLen);
        onProgress?.(1);
        return Promise.resolve(true);
      }

      return new Promise((resolve) => {
        let startTs = null;
        const step = (ts) => {
          if (myToken !== tokenRef.current) return resolve(false);
          if (startTs === null) startTs = ts;
          const k = Math.min(1, (ts - startTs) / dur);
          const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          placeAt(pathEl, totalLen * eased);
          onProgress?.(eased);
          if (k < 1) {
            requestAnimationFrame(step);
          } else {
            resolve(true);
          }
        };
        requestAnimationFrame(step);
      });
    },
    [placeAt, reduced]
  );

  const pickRef = useRef(null);

  const walkCommon = useCallback(async () => {
    if (stateRef.current !== 'idle' || !pCRef.current) return;
    stateRef.current = 'walk';
    setPhase('walk');

    const ok = await travel(pCRef.current, 2400, (e) => {
      const updates = {};
      [
        [0.2, 0],
        [0.6, 1],
        [0.99, 2],
      ].forEach(([f, i]) => {
        if (e >= f) updates[`c${i}`] = true;
      });
      if (Object.keys(updates).length) {
        setLitNodes((prev) => {
          let changed = false;
          for (const k of Object.keys(updates)) {
            if (!prev[k]) changed = true;
          }
          return changed ? { ...prev, ...updates } : prev;
        });
      }
    });

    if (!ok) return;
    stateRef.current = 'fork';
    setPhase('fork');
    setHint({ text: 'Your call: tap a road, or drag him', wait: false });

    if (pendingRef.current) {
      const next = pendingRef.current;
      pendingRef.current = null;
      pickRef.current?.(next);
    }
  }, [travel]);

  const pick = useCallback(
    async (k) => {
      if (stateRef.current === 'idle' || stateRef.current === 'walk') {
        pendingRef.current = k;
        if (stateRef.current === 'idle') walkCommon();
        return;
      }

      tokenRef.current += 1;
      stateRef.current = 'go';
      setPhase('go');
      setChoice(k);
      setHoverRoad(null);

      setLitNodes((prev) => {
        const next = { ...prev };
        ['g', 's'].forEach((prefix) => {
          [0, 1, 2].forEach((i) => {
            delete next[`${prefix}${i}`];
          });
        });
        return next;
      });

      const up = k === 'g';
      if (pCRef.current) {
        placeAt(pCRef.current, pCRef.current.getTotalLength());
      }
      setHint({ text: up ? 'Taking the AtLa road…' : 'Staying as he is…', wait: true });

      const targetPath = up ? pURef.current : pLRef.current;
      const ok = await travel(targetPath, 3000, (e) => {
        const updates = {};
        FR_.forEach((f, i) => {
          if (e >= f - 0.02) updates[`${k}${i}`] = true;
        });
        if (Object.keys(updates).length) {
          setLitNodes((prev) => {
            let changed = false;
            for (const key of Object.keys(updates)) {
              if (!prev[key]) changed = true;
            }
            return changed ? { ...prev, ...updates } : prev;
          });
        }
      });

      if (!ok) return;
      stateRef.current = 'done';
      setPhase('done');
      setResultText(data.res[k]);
      setHint({ text: up ? 'Now tap the other road to compare' : 'Now tap the AtLa road', wait: false });
    },
    [data, placeAt, travel, walkCommon]
  );

  pickRef.current = pick;

  const resetRoad = useCallback(() => {
    tokenRef.current += 1;
    stateRef.current = 'idle';
    pendingRef.current = null;
    dragRef.current = false;
    setPhase('idle');
    setChoice(null);
    setHoverRoad(null);
    setLitNodes({});
    setHint({ text: 'Walking to the fork…', wait: true });
    setResultText('Tap a road, or drag him up or down at the fork.');
    if (pCRef.current) placeAt(pCRef.current, 0);
    if (visibleRef.current) {
      requestAnimationFrame(() => walkCommon());
    }
  }, [placeAt, walkCommon]);

  // Compute exact SVG branch node coordinates from the rendered paths
  useEffect(() => {
    if (!pURef.current || !pLRef.current) return;
    const LU = pURef.current.getTotalLength();
    const LL = pLRef.current.getTotalLength();
    const pts = { c0: [150, 300], c1: [320, 300], c2: [480, 300] };
    FR_.forEach((f, i) => {
      const a = pURef.current.getPointAtLength(LU * f);
      const b = pLRef.current.getPointAtLength(LL * f);
      pts[`g${i}`] = [a.x, a.y];
      pts[`s${i}`] = [b.x, b.y];
    });
    setBranchPoints(pts);
  }, []);

  // Reset when track changes
  useEffect(() => {
    resetRoad();
  }, [track, resetRoad]);

  // Start walking when road scrolls into view
  useEffect(() => {
    const el = roadRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      visibleRef.current = true;
      walkCommon();
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0].isIntersecting;
        if (visibleRef.current && stateRef.current === 'idle') {
          walkCommon();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [walkCommon]);

  const toSvgPoint = (e) => {
    const svg = svgRef.current;
    if (!svg) return { x: 480, y: 300 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 480, y: 300 };
    return pt.matrixTransform(ctm.inverse());
  };

  const handleTravDown = (e) => {
    if (stateRef.current !== 'fork') return;
    dragRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setPhase('go');
    e.preventDefault();
  };

  const handleTravMove = (e) => {
    if (!dragRef.current || !travRef.current) return;
    const p = toSvgPoint(e);
    const x = Math.max(470, Math.min(620, p.x));
    const y = Math.max(200, Math.min(400, p.y));
    travRef.current.setAttribute('transform', `translate(${x} ${y})`);
    setHoverRoad(y < 285 ? 'g' : y > 315 ? 's' : null);
  };

  const handleTravUp = (e) => {
    if (!dragRef.current) return;
    dragRef.current = false;
    setHoverRoad(null);
    const p = toSvgPoint(e);
    if (p.y < 285) {
      pick('g');
    } else if (p.y > 315) {
      pick('s');
    } else {
      if (pCRef.current) placeAt(pCRef.current, pCRef.current.getTotalLength());
      setPhase('fork');
    }
  };

  const handleTagKeyDown = (e, go) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(go);
    }
  };

  const isFork = phase === 'fork';
  const dimUp = choice === 's';
  const dimLow = choice === 'g';
  const travSvgMarkup = person(0, 0, 0.36, { shirt: data.shirt, pants: '#2e3a40' });

  return (
    <div className="st-rv">
      <div
        ref={roadRef}
        className={`st-road${isFork ? ' fork' : ''}`}
        data-state={phase}
        id="road"
      >
      <div className="st-road-top">
        <h3>{data.title}</h3>
        <span className={`st-hint${hint.wait ? ' wait' : ''}`}>{hint.text}</span>
      </div>
      <div className="st-road-sc">
        <svg
          ref={svgRef}
          className="st-road-svg"
          viewBox="0 0 1100 450"
          role="img"
          aria-label="Career road with a fork. Tap a road to choose it."
        >
          <path className="rd" d={PC} />
          <path
            className={`rd up${dimUp ? ' dim' : ''}${hoverRoad === 'g' && (isFork || phase === 'done') ? ' hov' : ''}`}
            d={PU}
          />
          <path
            className={`rd low${dimLow ? ' dim' : ''}${hoverRoad === 's' && (isFork || phase === 'done') ? ' hov' : ''}`}
            d={PL}
          />
          <path className="cl" d={PC} />
          <path className={`cl${dimUp ? ' dim' : ''}`} d={PU} />
          <path className={`cl${dimLow ? ' dim' : ''}`} d={PL} />
          <path ref={pCRef} d={PC} fill="none" />
          <path ref={pURef} d={PU} fill="none" />
          <path ref={pLRef} d={PL} fill="none" />

          <path
            className="hit u"
            d={PU}
            onClick={() => pick('g')}
            onMouseEnter={() => setHoverRoad('g')}
            onMouseLeave={() => setHoverRoad(null)}
          />
          <path
            className="hit l"
            d={PL}
            onClick={() => pick('s')}
            onMouseEnter={() => setHoverRoad('s')}
            onMouseLeave={() => setHoverRoad(null)}
          />

          <g
            className={`btag g${dimUp ? ' off' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Choose Upskill with AtLa road"
            onClick={() => pick('g')}
            onKeyDown={(e) => handleTagKeyDown(e, 'g')}
            onMouseEnter={() => setHoverRoad('g')}
            onMouseLeave={() => setHoverRoad(null)}
          >
            <rect x="430" y="176" width="182" height="36" rx="18" />
            <text x="521" y="199" textAnchor="middle">
              Upskill with AtLa ↗
            </text>
          </g>
          <g
            className={`btag s${dimLow ? ' off' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Choose Stay as you are road"
            onClick={() => pick('s')}
            onKeyDown={(e) => handleTagKeyDown(e, 's')}
            onMouseEnter={() => setHoverRoad('s')}
            onMouseLeave={() => setHoverRoad(null)}
          >
            <rect x="440" y="404" width="160" height="36" rx="18" />
            <text x="520" y="427" textAnchor="middle">
              Stay as you are ↘
            </text>
          </g>

          <circle className={`pulse${isFork ? ' go' : ''}`} cx="480" cy="300" r="14" />

          <g>
            {Object.entries(branchPoints).map(([k, [x, y]]) => {
              const kind = k[0] === 'c' ? '' : k[0];
              const isOn = !!litNodes[k];
              return (
                <g key={k} className={`nd ${kind}${isOn ? ' on' : ''}`} transform={`translate(${x} ${y})`}>
                  <circle r="9" />
                </g>
              );
            })}
          </g>

          <g>
            {Object.entries(branchPoints).map(([k, [x, y]]) => {
              const [dx, dy, anchor] = LO[k];
              const arr = data[k[0]][Number(k[1])];
              const isOn = !!litNodes[k];
              const isDim = (choice === 'g' && k[0] === 's') || (choice === 's' && k[0] === 'g');
              return (
                <g key={k} className={`lb ${k[0]}${isOn ? ' on' : ''}${isDim ? ' dim' : ''}`}>
                  <text className="t" x={x + dx} y={y + dy} textAnchor={anchor}>
                    {arr[0]}
                  </text>
                  <text className="u" x={x + dx} y={y + dy + 18} textAnchor={anchor}>
                    {arr[1]}
                  </text>
                </g>
              );
            })}
          </g>

          <g
            ref={travRef}
            className="trav"
            transform="translate(60 306)"
            onPointerDown={handleTravDown}
            onPointerMove={handleTravMove}
            onPointerUp={handleTravUp}
            onPointerCancel={handleTravUp}
          >
            <rect x="-26" y="-66" width="52" height="74" fill="transparent" />
            <ellipse cx="0" cy="2" rx="10" ry="3" fill="#0d1f22" opacity=".12" />
            <g className="bob" dangerouslySetInnerHTML={{ __html: travSvgMarkup }} />
          </g>
        </svg>
      </div>
      <div className="st-road-foot">
        <span>{resultText}</span>
        <button type="button" onClick={resetRoad}>
          Start again
        </button>
      </div>
      </div>
    </div>
  );
}
