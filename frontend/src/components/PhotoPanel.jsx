/**
 * The link box with photos behind it: each photo fades in with a slow zoom,
 * and on a computer the box tilts in 3D toward the mouse.
 */
import { useEffect, useRef, useState } from 'react';

// pos = which part of the photo stays in view (x% y%) when the box crops it
const PHOTOS = [
  { src: '/nails/f183299f-a25b-4713-b956-4f06cd112525.JPG', pos: '50% 47%' },
  { src: '/nails/02072e18-fe66-4d77-af0e-c3538d325692.JPG', pos: '50% 42%' },
  { src: '/nails/baa59a3f-2d2d-4539-aeae-194c7cbe7ef6.JPG', pos: '50% 35%' },
];
const EVERY = 5000;

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PhotoPanel({ children }) {
  const panelRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    PHOTOS.forEach((p) => { const img = new Image(); img.src = p.src; });
    const id = setInterval(() => setActive((i) => (i + 1) % PHOTOS.length), EVERY);
    return () => clearInterval(id);
  }, []);

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const el = panelRef.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };

  const handleLeave = () => {
    const el = panelRef.current;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className="photo-stage" onPointerMove={handleMove} onPointerLeave={handleLeave}>
      <section ref={panelRef} className="panel photo-panel">
        <div className="photo-bg" aria-hidden="true">
          {PHOTOS.map((p, i) => (
            <div
              key={p.src}
              className={`photo${i === active ? ' on' : ''}`}
              style={{ backgroundImage: `url(${p.src})`, backgroundPosition: p.pos }}
            />
          ))}
        </div>
        <div className="photo-shine" aria-hidden="true" />
        <div className="photo-veil" aria-hidden="true" />
        <div className="photo-content">{children}</div>
      </section>
    </div>
  );
}

export default PhotoPanel;
