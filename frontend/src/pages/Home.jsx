import React from 'react'
import Navbar from '../components/layout/Navbar.jsx'
import HeroSection from '../components/hero/HeroSection.jsx'
import RoomLobby from '../components/ui/RoomLobby.jsx'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#070b0a]">
      <Navbar />
      <HeroSection />

      {/* Features strip */}
      <section className="py-20 px-6 border-y border-white/5 bg-[#0a100d]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Real-Time Sync', desc: 'WebSocket-based live editing' },
            { label: 'Multi-File', desc: 'Full workspace per room' },
            { label: 'Monaco Editor', desc: 'VS Code quality experience' },
            { label: 'User Presence', desc: 'See who\'s coding live' },
          ].map(({ label, desc }) => (
            <div key={label} className="flex flex-col gap-2">
              <div className="w-8 h-1 rounded-full bg-[#5ed29c]/60" />
              <p className="font-jakarta font-bold text-white text-sm">{label}</p>
              <p className="text-white/40 text-xs font-inter leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Room lobby */}
      <RoomLobby />

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 text-center">
        <p className="text-white/20 font-inter text-xs">
          © 2025 CodeNest. Built with React, FastAPI & ❤️
        </p>
      </footer>
    </div>
  )
}
