import React, { Suspense, useEffect, useRef, useState } from 'react';

let webglCache;
export function can3D() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (webglCache === undefined) {
    try {
      const c = document.createElement('canvas');
      webglCache = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}

/**
 * Mounts a lazily-loaded 3D scene only once its slot nears the viewport, and tells it
 * whether it is currently visible (so it can pause rendering when scrolled away).
 */
export default function LazyCanvas({ load, className = '', style, fallback = null, sceneProps = {} }) {
  const ref = useRef(null);
  const [Scene, setScene] = useState(null);
  const [visible, setVisible] = useState(false);
  const [enabled] = useState(can3D);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setScene((prev) => prev || React.lazy(load));
        }
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [enabled, load]);

  return (
    <div ref={ref} className={className} style={style} aria-hidden="true">
      {enabled && Scene ? (
        <Suspense fallback={fallback}>
          <Scene active={visible} {...sceneProps} />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
