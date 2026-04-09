import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Plus, ArrowRight, Hash } from 'lucide-react'
import { useUserStore } from '../../store/index.js'

function generateRoomId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export default function RoomLobby() {
  const navigate = useNavigate()
  const { username, setUsername, isLoggedIn, login } = useUserStore()

  const [nameInput, setNameInput] = useState('')
  const [roomInput, setRoomInput] = useState('')
  const [mode, setMode] = useState('') // 'create' | 'join'
  const [error, setError] = useState('')

  const handleSetName = (e) => {
    e.preventDefault()
    const name = nameInput.trim()
    if (!name) return setError('Please enter a username.')
    login(name)
    setError('')
  }

  const handleCreate = () => {
    if (!isLoggedIn) return
    const id = generateRoomId()
    navigate(`/room/${id}`)
  }

  const handleJoin = (e) => {
    e.preventDefault()
    const id = roomInput.trim().toUpperCase()
    if (!id) return setError('Please enter a room code.')
    if (id.length < 4) return setError('Room code must be at least 4 characters.')
    navigate(`/room/${id}`)
  }

  return (
    <section className="py-32 px-6" id="editor">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <p className="font-jakarta font-bold text-[#5ed29c] uppercase tracking-[0.2em] text-[11px] mb-3">
            Collaborative Workspace
          </p>
          <h2
            className="font-inter font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-0.03em' }}
          >
            Code Together, In Real Time
          </h2>
          <p className="text-white/50 font-inter text-sm mt-4 max-w-md mx-auto leading-relaxed">
            Create a room or join an existing one. Share the code with teammates and start collaborating instantly.
          </p>
        </div>

        {/* Username gate */}
        {!isLoggedIn ? (
          <div className="max-w-sm mx-auto">
            <div className="glass-card rounded-2xl p-8">
              <h3 className="font-jakarta font-bold text-white text-lg mb-2">Choose a username</h3>
              <p className="text-white/40 text-sm font-inter mb-6">
                This will be visible to other collaborators in your room.
              </p>
              <form onSubmit={handleSetName} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="e.g. codeninja"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={20}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-inter text-sm placeholder:text-white/25 focus:outline-none focus:border-[#5ed29c]/50 transition-colors"
                />
                {error && <p className="text-red-400 text-xs font-inter">{error}</p>}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-jakarta font-semibold text-sm transition-all duration-200 hover:opacity-90"
                  style={{ background: '#5ed29c', color: '#070b0a' }}
                >
                  Continue
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Create Room */}
            <div className="glass-card rounded-2xl p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5ed29c]/10 border border-[#5ed29c]/20 flex items-center justify-center">
                  <Plus size={18} className="text-[#5ed29c]" />
                </div>
                <div>
                  <h3 className="font-jakarta font-bold text-white text-base">Create Room</h3>
                  <p className="text-white/40 text-xs font-inter">Start a new session</p>
                </div>
              </div>
              <p className="text-white/50 text-sm font-inter leading-relaxed">
                Create a new collaborative room. A unique code will be generated that you can share with your team.
              </p>
              <button
                onClick={handleCreate}
                className="mt-auto flex items-center justify-center gap-2 w-full py-3 rounded-xl font-jakarta font-semibold text-sm transition-all duration-200 hover:gap-4"
                style={{ background: '#5ed29c', color: '#070b0a' }}
              >
                Create New Room
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Join Room */}
            <div className="glass-card rounded-2xl p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Users size={18} className="text-white/60" />
                </div>
                <div>
                  <h3 className="font-jakarta font-bold text-white text-base">Join Room</h3>
                  <p className="text-white/40 text-xs font-inter">Enter a room code</p>
                </div>
              </div>
              <form onSubmit={handleJoin} className="flex flex-col gap-4 flex-1">
                <div className="relative">
                  <Hash
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                  />
                  <input
                    type="text"
                    placeholder="ROOM CODE"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                    maxLength={10}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white font-mono text-sm placeholder:text-white/25 focus:outline-none focus:border-[#5ed29c]/50 transition-colors tracking-widest"
                  />
                </div>
                {error && <p className="text-red-400 text-xs font-inter">{error}</p>}
                <button
                  type="submit"
                  className="mt-auto flex items-center justify-center gap-2 w-full py-3 rounded-xl font-jakarta font-semibold text-sm border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-all duration-200"
                >
                  Join Room
                  <ArrowRight size={15} />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Logged in as... */}
        {isLoggedIn && (
          <p className="text-center text-white/30 font-inter text-xs mt-8">
            Logged in as{' '}
            <span className="text-[#5ed29c]">@{username}</span>
            {' · '}
            <button
              onClick={() => useUserStore.getState().logout()}
              className="underline hover:text-white/50 transition-colors"
            >
              Change
            </button>
          </p>
        )}
      </div>
    </section>
  )
}
