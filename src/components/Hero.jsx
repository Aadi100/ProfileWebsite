import React, { useState, useEffect, lazy, Suspense } from 'react';
import TiltCard from './three/TiltCard';
import { personalInfo } from '../data/portfolioData';
import { ArrowRight } from 'lucide-react';

const HeroScene = lazy(() => import('./three/HeroScene'));
const SHAPE_LABELS = ['Systems Core', 'IoT Hardware', 'Biometric Identity', 'Applied AI'];

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

const roles = [
  "Full-Stack Engineer & Systems Architect",
  "Building Biometric IoT Middleware in C# .NET",
  "Architecting Multi-Tenant Cloud in Supabase",
  "Crafting High-Performance React 19 Platforms",
  "Shipping Multi-Provider LLM Routers & AI Pipelines",
  "Automating Video Content with Python & FFmpeg",
  "Developing On-Device Mobile AI with Expo"
];

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [shapeIndex, setShapeIndex] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShow3D(!reduced && supportsWebGL());
  }, []);

  useEffect(() => {
    const fullRole = roles[roleIndex];
    const typingSpeed = isDeleting ? 40 : 80;

    const timer = setTimeout(() => {
      if (!isDeleting) {
        setCurrentText(fullRole.substring(0, currentText.length + 1));
        if (currentText === fullRole) {
          setTimeout(() => setIsDeleting(true), 1800);
        }
      } else {
        setCurrentText(fullRole.substring(0, currentText.length - 1));
        if (currentText === '') {
          setIsDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
        }
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, roleIndex]);

  return (
    <section className="section" style={{ paddingTop: '7.5rem', paddingBottom: '4rem', position: 'relative' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3.5rem', alignItems: 'center' }} className="hero-grid">
          
          {/* Left Column: Hero Content */}
          <div className="hero-content">
            {/* Status Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.4rem 0.95rem',
                borderRadius: '9999px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#10b981',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '1.5rem'
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 10px #10b981'
                }}
              />
              {personalInfo.badge}
            </div>

            {/* Name & Title */}
            <h1
              className="text-3d"
              style={{
                fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
                fontWeight: 800,
                lineHeight: 1.15,
                marginBottom: '1rem',
                letterSpacing: '-0.025em'
              }}
            >
              Hi, I'm <span style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{personalInfo.name}</span>
            </h1>

            {/* Typewriter Subtitle */}
            <div
              style={{
                minHeight: '2.5rem',
                display: 'flex',
                alignItems: 'center',
                fontSize: 'clamp(1.1rem, 2.5vw, 1.45rem)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                marginBottom: '1.5rem'
              }}
            >
              <span style={{ color: '#06b6d4', marginRight: '0.5rem' }}>&gt;</span>
              <span>{currentText}</span>
              <span className="blinking-cursor"></span>
            </div>

            {/* Bio Paragraph */}
            <p
              style={{
                fontSize: '1rem',
                color: 'var(--text-muted)',
                lineHeight: 1.75,
                maxWidth: '660px',
                marginBottom: '2rem'
              }}
            >
              Specializing in the <strong>Microsoft .NET ecosystem (C#, ASP.NET Core, EF Core)</strong>, <strong>modern React</strong>, and <strong>Applied AI</strong>. Combining full-stack and systems engineering with machine learning integration—from deploying <strong>on-device edge AI models (computer vision &amp; TensorFlow Lite)</strong> and real-time behavioral anomaly detection, to <strong>multi-provider LLM routing &amp; AI video automation</strong>, to architecting high-reliability IoT middleware and scalable cloud platforms with immutable audit ledgers and strict RBAC.
            </p>

            {/* CTA Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
              <a href="#projects" className="btn btn-primary">
                <span>Explore Projects</span>
                <ArrowRight size={18} />
              </a>
              <a href="#contact" className="btn btn-ghost" style={{ border: '1px solid var(--border-subtle)' }}>
                <span>Get In Touch</span>
              </a>
            </div>

            {/* Location & Quick Meta */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: 'var(--text-dim)', fontSize: '0.88rem', fontFamily: 'var(--font-mono)' }}>
              <span>📍 {personalInfo.location}</span>
              <span>⚡ Full Stack & Systems Architecture</span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Scene */}
          <div className="hero-scene-slot" aria-hidden="true">
            {show3D ? (
              <Suspense fallback={null}>
                <div className="hero-canvas"><HeroScene onShapeChange={setShapeIndex} /></div>
              </Suspense>
            ) : (
              <div className="hero-canvas" style={{ display: 'grid', placeItems: 'center' }}>
                <div className="pulse-glow" style={{ width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.35), rgba(6,182,212,0.1) 60%, transparent 70%)' }} />
              </div>
            )}
            {show3D && (
              <div className="morph-caption" key={shapeIndex}>
                <span className="morph-dot" />
                {SHAPE_LABELS[shapeIndex]}
              </div>
            )}
          </div>

        </div>

        {/* 3D Stat Cards */}
        <div className="hero-stats">
          {personalInfo.stats.map((stat, i) => (
            <TiltCard key={stat.label} className="glass-card" max={14} style={{ padding: '1.25rem 1.35rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div className="pop-3d" style={{ fontSize: '1.6rem', fontWeight: 800, color: i % 2 ? '#06b6d4' : '#10b981', lineHeight: 1.1 }}>{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.35rem' }}>{stat.label}</div>
            </TiltCard>
          ))}
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .hero-grid {
            grid-template-columns: 1.1fr 0.9fr !important;
          }
        }
        .hero-stats {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-top: 3rem;
        }
        @media (min-width: 760px) {
          .hero-stats { grid-template-columns: repeat(4, 1fr); }
        }
      `}</style>
    </section>
  );
}
