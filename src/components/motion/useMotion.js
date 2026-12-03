import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lenis smooth scrolling, synced with GSAP ScrollTrigger and driving in-page anchor links. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id === '#') {
        e.preventDefault();
        lenis.scrollTo(0);
        return;
      }
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70 });
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
}

/** Section headings assemble letter-by-letter in 3D; section tags decode like a terminal. */
export function useTextReveals() {
  useEffect(() => {
    if (reducedMotion()) return;
    let ctx;
    let cancelled = false;
    // Split only after web fonts load so character metrics are final.
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
      document.querySelectorAll('.section-title').forEach((el) => {
        const split = SplitText.create(el, { type: 'words,chars', wordsClass: 'split-word' });
        gsap.set(el, { perspective: 600 });
        gsap.from(split.chars, {
          yPercent: 110,
          rotateX: -95,
          opacity: 0,
          transformOrigin: '50% 100% -20px',
          ease: 'back.out(1.6)',
          duration: 0.9,
          stagger: 0.022,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });

      document.querySelectorAll('.section-tag span').forEach((el) => {
        const text = el.textContent;
        gsap.to(el, {
          duration: 1.2,
          scrambleText: { text, chars: '01<>/{}#$_', revealDelay: 0.3, speed: 0.6 },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        });
      });
      });
      ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);
}

/** Cards reveal with a holographic scan-line sweep as they scroll in. Re-runs when `deps` change. */
export function useScanReveal(selector, deps = []) {
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray(selector);
      gsap.set(els, { clipPath: 'inset(0% 0% 100% 0%)', filter: 'blur(6px) brightness(1.6)', y: 30 });
      ScrollTrigger.batch(els, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          batch.forEach((el) => el.classList.add('is-scanning'));
          gsap.to(batch, {
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'blur(0px) brightness(1)',
            y: 0,
            duration: 1.1,
            ease: 'power3.out',
            stagger: 0.12,
            onComplete: () => batch.forEach((el) => {
              el.classList.remove('is-scanning');
              gsap.set(el, { clearProps: 'clipPath,filter,transform' });
            })
          });
        }
      });
    });
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
