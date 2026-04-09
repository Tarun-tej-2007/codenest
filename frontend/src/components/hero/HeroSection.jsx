import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import HeroVideo from './HeroVideo.jsx'
import GlassCard from './GlassCard.jsx'

export default function HeroSection() {
  const navigate = useNavigate()

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden bg-[#070b0a]">
      {/* ── Background Video ── */}
      <HeroVideo />

      {/* ── Overlay Gradients ── */}
      {/* Left gradient */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'linear-gradient(to right, #070b0a 0%, transparent 60%)',
        }}
      />
      {/* Bottom gradient */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'linear-gradient(to top, #070b0a 0%, transparent 50%)',
        }}
      />

      {/* ── Grid Lines ── */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {[25, 50, 75].map((pct) => (
          <div
            key={pct}
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${pct}%`,
              background: 'rgba(255,255,255,0.10)',
            }}
          />
        ))}
      </div>

      {/* ── Central SVG Glow ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <svg
          width="900"
          height="400"
          viewBox="0 0 900 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="opacity-50"
        >
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="25" result="blur" />
            </filter>
          </defs>
          <ellipse
            cx="450"
            cy="200"
            rx="350"
            ry="120"
            fill="url(#glowGradient)"
            filter="url(#glow)"
          />
          <defs>
            <radialGradient id="glowGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#5ed29c" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#0a4a2e" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#070b0a" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* ── Main Content ── */}
      <div className="relative z-20 flex flex-col items-center justify-center flex-1 px-6 pt-24 pb-20 text-center">
        {/* Glass Card */}
        <GlassCard />

        {/* Eyebrow */}
        <p
          className="font-jakarta font-bold text-[#5ed29c] uppercase tracking-[0.2em] mb-4"
          style={{ fontSize: '11px' }}
        >
          Career-Ready Curriculum
        </p>

        {/* Headline */}
        <h1
          className="font-inter font-extrabold leading-none tracking-tight text-white mb-6"
          style={{
            fontSize: 'clamp(40px, 7vw, 72px)',
            letterSpacing: '-0.03em',
          }}
        >
          LAUNCH YOUR CODING
          <br />
          CAREER<span style={{ color: '#5ed29c' }}>.</span>
        </h1>

        {/* Description */}
        <p
          className="font-inter text-white/70 max-w-[512px] leading-relaxed mb-10"
          style={{ fontSize: '14px' }}
        >
          Master modern full-stack development through hands-on, project-based courses
          built by engineers who&apos;ve shipped to millions of users.
        </p>

        {/* CTA */}
        <button
          onClick={() => navigate('/editor')}
          className="flex items-center gap-2 rounded-full font-jakarta font-semibold px-7 py-3.5 transition-all duration-200 hover:gap-4 hover:shadow-lg"
          style={{
            background: '#5ed29c',
            color: '#070b0a',
            fontSize: '14px',
            letterSpacing: '0.02em',
            boxShadow: '0 0 30px rgba(94,210,156,0.3)',
          }}
        >
          Get Started
          <ArrowRight size={16} />
        </button>
      </div>

      {/* ── Scroll indicator ── */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
        <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
        <span className="text-white/30 font-jakarta" style={{ fontSize: '9px', letterSpacing: '0.2em' }}>
          SCROLL
        </span>
      </div>
    </section>
  )
}
