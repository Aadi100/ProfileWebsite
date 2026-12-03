import React, { useEffect, useRef, useState } from 'react';

const MAGNETIC = '.btn, a, button';

/**
 * Glowing cursor: a precise dot, a lagging ring that grows over interactive elements,
 * a fading light trail, and a magnetic pull on buttons. Fine pointers only.
 */
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const trail = useRef(null);
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');
    const canvas = trail.current;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();

    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { ...mouse };
    const points = [];
    let hover = null;
    let raf;

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      points.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (points.length > 40) points.shift();
    };
    const onOver = (e) => {
      hover = e.target.closest(MAGNETIC);
      ring.current.classList.toggle('is-hover', !!hover);
    };
    const onDown = () => ring.current.classList.add('is-down');
    const onUp = () => ring.current.classList.remove('is-down');
    const onLeaveMagnet = (e) => {
      const el = e.target.closest?.('.btn');
      if (el) el.style.transform = '';
    };

    const loop = () => {
      // Magnetic pull on buttons
      let tx = mouse.x, ty = mouse.y;
      if (hover && hover.classList.contains('btn')) {
        const r = hover.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = mouse.x - cx, dy = mouse.y - cy;
        hover.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
        tx = cx + dx * 0.35;
        ty = cy + dy * 0.35;
      }
      ringPos.x += (tx - ringPos.x) * 0.18;
      ringPos.y += (ty - ringPos.y) * 0.18;
      dot.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      // Light trail
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        b.life -= 0.035;
        if (b.life <= 0) continue;
        ctx.strokeStyle = `rgba(16, 185, 129, ${b.life * 0.45})`;
        ctx.lineWidth = b.life * 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      while (points.length && points[0].life <= 0) points.shift();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mouseout', onLeaveMagnet, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mouseout', onLeaveMagnet);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <canvas ref={trail} className="cursor-trail" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
