import { useCallback, useEffect, useRef, useState } from 'react';

export default function AtlaLayer({ beforeSvg, afterSvg, labels }) {
  const stageRef = useRef(null);
  const draggingRef = useRef(false);
  const pctRef = useRef(0);

  const [pct, setPct] = useState(0);
  const [idle, setIdle] = useState(true);
  const [snap, setSnap] = useState(false);

  const applyPct = useCallback((value) => {
    const clamped = Math.max(0, Math.min(100, value));
    pctRef.current = clamped;
    setPct(clamped);
    if (stageRef.current) {
      stageRef.current.style.setProperty('--p', `${clamped}%`);
    }
  }, []);

  useEffect(() => {
    if (stageRef.current) {
      stageRef.current.style.setProperty('--p', `${pctRef.current}%`);
    }
  }, []);

  const getPointerPct = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return 0;
    return ((e.clientX - rect.left) / rect.width) * 100;
  };

  const handlePointerDown = (e) => {
    setIdle(false);
    setSnap(false);
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    applyPct(getPointerPct(e));
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    applyPct(getPointerPct(e));
  };

  const handlePointerEnd = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setSnap(true);
    applyPct(pctRef.current > 50 ? 100 : 0);
  };

  const handleToggle = () => {
    setIdle(false);
    setSnap(true);
    applyPct(pctRef.current > 50 ? 0 : 100);
  };

  const at = pct > 50 ? 1 : 0;
  const dataAt = pct <= 0 ? '0' : pct >= 100 ? '1' : 'm';

  return (
    <div className="st-lyr st-rv">
      <div
        ref={stageRef}
        className={`st-lyr-stage${idle ? ' idle' : ''}${snap ? ' snap' : ''}`}
        data-at={dataAt}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: beforeSvg }}
        />
        <div className="st-aft">
          <svg
            viewBox="0 0 800 500"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: afterSvg }}
          />
        </div>
        <span className="st-lyr-state">{labels[at]}</span>
        <div className="st-hdl">
          <span>
            Drag the AtLa layer <i className="ar" aria-hidden="true">{at ? '←' : '→'}</i>
          </span>
        </div>
      </div>
      <div className="st-lyr-foot">
        <span>Drag the AtLa layer across. Drag it back to undo.</span>
        <button type="button" onClick={handleToggle} aria-pressed={at === 1}>
          {at ? 'Go back' : 'Show the change'}
        </button>
      </div>
    </div>
  );
}
