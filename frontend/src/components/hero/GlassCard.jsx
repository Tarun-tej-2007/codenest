import React from 'react'

export default function GlassCard() {
  return (
    <div
      className="glass-card rounded-2xl w-[200px] h-[200px] flex flex-col items-start justify-end p-5 translate-y-[-50px] mx-auto"
      style={{ borderRadius: '16px' }}
    >
      {/* Decorative dot grid */}
      <div className="absolute top-4 right-4 grid grid-cols-3 gap-[5px]">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="w-[3px] h-[3px] rounded-full bg-white/20" />
        ))}
      </div>

      {/* Year badge */}
      <span
        className="font-jakarta text-white/50 mb-2"
        style={{ fontSize: '14px', letterSpacing: '0.05em' }}
      >
        [ 2025 ]
      </span>

      {/* Title */}
      <p className="font-jakarta font-semibold text-white leading-snug mb-2"
        style={{ fontSize: '18px' }}>
        Taught by{' '}
        <em className="font-serif not-italic" style={{ fontStyle: 'italic', fontFamily: '"Instrument Serif", serif' }}>
          Industry
        </em>{' '}
        Professionals
      </p>

      {/* Description */}
      <p className="text-white/50 leading-snug font-inter" style={{ fontSize: '11px' }}>
        Real-world projects from engineers at top tech companies.
      </p>
    </div>
  )
}
