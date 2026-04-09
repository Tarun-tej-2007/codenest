import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'PROJECTS', href: '#projects' },
  { label: 'BLOG', href: '#blog' },
  { label: 'ABOUT', href: '#about' },
  { label: 'RESUME', href: '#resume' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? 'bg-[#070b0a]/80 backdrop-blur-md border-b border-white/5' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-[#5ed29c] flex items-center justify-center">
              <span className="text-[#070b0a] font-bold text-sm font-jakarta">C</span>
            </div>
            <span className="text-white font-bold text-lg font-jakarta tracking-tight">
              Code<span className="text-[#5ed29c]">Nest</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="text-white/60 hover:text-[#5ed29c] text-xs font-jakarta font-semibold tracking-widest transition-colors duration-200"
              >
                {label}
              </a>
            ))}
            <button
              onClick={() => navigate('/editor')}
              className="px-4 py-1.5 rounded-full bg-[#5ed29c]/10 border border-[#5ed29c]/30 text-[#5ed29c] text-xs font-jakarta font-semibold tracking-wider hover:bg-[#5ed29c]/20 transition-all duration-200"
            >
              OPEN EDITOR
            </button>
          </nav>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white/70 hover:text-white p-1"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      {/* Mobile fullscreen overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] bg-[#070b0a]/98 backdrop-blur-xl flex flex-col">
          <div className="px-6 h-16 flex items-center justify-between border-b border-white/5">
            <span className="text-white font-bold text-lg font-jakarta tracking-tight">
              Code<span className="text-[#5ed29c]">Nest</span>
            </span>
            <button
              className="text-white/70 hover:text-white p-1"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>

          <nav className="flex flex-col items-center justify-center flex-1 gap-10">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="text-white/50 hover:text-[#5ed29c] text-2xl font-jakarta font-bold tracking-widest transition-colors duration-200"
              >
                {label}
              </a>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false)
                navigate('/editor')
              }}
              className="mt-4 px-8 py-3 rounded-full bg-[#5ed29c] text-[#070b0a] font-jakarta font-bold text-sm tracking-wider hover:bg-[#5ed29c]/90 transition-all duration-200"
            >
              OPEN EDITOR
            </button>
          </nav>
        </div>
      )}
    </>
  )
}
