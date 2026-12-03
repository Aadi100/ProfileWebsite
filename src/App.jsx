import React, { useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import SkillsMatrix from './components/SkillsMatrix';
import ExperienceTimeline from './components/ExperienceTimeline';
import InteractiveTerminal from './components/InteractiveTerminal';
import Contact from './components/Contact';
import Footer from './components/Footer';
import useReveal3D from './components/three/useReveal3D';
import LazyCanvas from './components/three/LazyCanvas';
import Cursor from './components/motion/Cursor';
import BootLoader from './components/motion/BootLoader';
import { useSmoothScroll, useTextReveals } from './components/motion/useMotion';

const loadBackground = () => import('./components/three/BackgroundScene');

export default function App() {
  useReveal3D();
  useSmoothScroll();
  useTextReveals();
  useEffect(() => {
    // Disable automatic browser scroll restoration on refresh or load
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    // Always start at the top of the page on initial load
    window.scrollTo(0, 0);

    const handleBeforeUnload = () => {
      window.scrollTo(0, 0);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  return (
    <div className="portfolio-app" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <BootLoader />
      <Cursor />
      <LazyCanvas className="bg-scene" load={loadBackground} />
      <div className="grid-floor" aria-hidden="true" />
      <Navbar />
      <main style={{ flex: 1 }}>
        <Hero />
        <About />
        <Projects />
        <SkillsMatrix />
        <ExperienceTimeline />
        <InteractiveTerminal />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
