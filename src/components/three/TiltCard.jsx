import React, { useRef, useCallback } from 'react';

const canHover =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Wraps children in a 3D card that tilts toward the pointer, with a moving glare.
 * Falls back to a plain card on touch devices or when reduced motion is requested.
 */
export default function TiltCard({ children, className = '', style, max = 10, as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  const frame = useRef(0);

  const onMove = useCallback(
    (e) => {
      if (!canHover || !ref.current) return;
      const el = ref.current;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        el.style.setProperty('--rx', `${(0.5 - py) * max}deg`);
        el.style.setProperty('--ry', `${(px - 0.5) * max}deg`);
        el.style.setProperty('--gx', `${px * 100}%`);
        el.style.setProperty('--gy', `${py * 100}%`);
      });
    },
    [max]
  );

  const onLeave = useCallback(() => {
    if (!ref.current) return;
    cancelAnimationFrame(frame.current);
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  }, []);

  return (
    <Tag
      ref={ref}
      className={`tilt-card ${className}`}
      style={style}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      {...rest}
    >
      {children}
      <span className="tilt-glare" aria-hidden="true" />
    </Tag>
  );
}
