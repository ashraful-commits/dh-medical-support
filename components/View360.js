'use client';
import { useEffect, useRef, useState } from 'react';

export default function View360({ images = [], alt = '' }) {
  const frames = images.filter(Boolean);
  const count = frames.length;
  const [i, setI] = useState(0);
  const drag = useRef(null);

  useEffect(() => { setI(0); }, [images]);

  useEffect(() => {
    frames.forEach((src) => { const img = new Image(); img.src = src; });
  }, [images]);

  const wrap = (n) => ((n % count) + count) % count;
  const canSpin = count > 1;

  const onDown = (e) => {
    if (!canSpin) return;
    drag.current = { x: e.clientX, start: i };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    setI(wrap(drag.current.start + Math.round(dx / 12)));
  };
  const end = () => { drag.current = null; };
  const step = (n) => canSpin && setI(wrap(i + n));

  return (
    <div className="viewer">
      <div className="viewer-stage" onPointerDown={onDown} onPointerMove={onMove}
        onPointerUp={end} onPointerLeave={end} onPointerCancel={end}
        role="img" aria-label={alt || 'Product 360 view'}>
        {count ? <img src={frames[i]} alt={alt} draggable="false" /> : <p className="viewer-empty">No image available</p>}
        {canSpin && <span className="viewer-badge">360°</span>}
      </div>
      {canSpin && (<>
        <div className="viewer-ctrl">
          <button type="button" className="btn sm ghost-dark" onClick={() => step(-1)} aria-label="Previous frame">‹</button>
          <input type="range" className="viewer-range" min="0" max={count - 1} value={i}
            onChange={(e) => setI(Number(e.target.value))} aria-label="Rotate view" />
          <button type="button" className="btn sm ghost-dark" onClick={() => step(1)} aria-label="Next frame">›</button>
        </div>
        <p className="note center">Drag to rotate and view from every angle</p>
      </>)}
    </div>
  );
}
