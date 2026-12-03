import React, { useEffect, useState } from 'react';

const LINES = [
  'initializing runtime ............ ok',
  'mounting WebGL context .......... ok',
  'compiling particle shaders ...... ok',
  'syncing IoT middleware .......... ok',
  'loading neural modules .......... ok'
];
const DURATION = 1700;

function shouldShow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem('booted');
  } catch {
    return true;
  }
}

/** Short "system boot" intro shown once per browser session while the 3D layer warms up. */
export default function BootLoader() {
  const [visible, setVisible] = useState(shouldShow);
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    document.documentElement.classList.add('is-booting');
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / DURATION);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setLeaving(true);
        try { sessionStorage.setItem('booted', '1'); } catch { /* storage unavailable */ }
        setTimeout(() => {
          document.documentElement.classList.remove('is-booting');
          setVisible(false);
        }, 650);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('is-booting');
    };
  }, [visible]);

  if (!visible) return null;
  const shown = Math.ceil(progress * LINES.length);
  return (
    <div className={`boot-loader${leaving ? ' is-leaving' : ''}`} role="status" aria-label="Loading">
      <div className="boot-cube" aria-hidden="true">
        {['front', 'back', 'right', 'left', 'top', 'bottom'].map((f) => (
          <span key={f} className={`boot-face ${f}`} />
        ))}
      </div>
      <div className="boot-log">
        {LINES.slice(0, shown).map((l) => (
          <div key={l}><span className="boot-prompt">&gt;</span> {l}</div>
        ))}
      </div>
      <div className="boot-bar"><span style={{ transform: `scaleX(${progress})` }} /></div>
      <div className="boot-pct">{String(Math.round(progress * 100)).padStart(3, '0')}%</div>
    </div>
  );
}
