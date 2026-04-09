import React from 'react'
import { useRoomStore } from '../../store/index.js'
import { useUserStore } from '../../store/index.js'
import { Wifi, WifiOff } from 'lucide-react'

const AVATAR_COLORS = [
  '#5ed29c', '#60a5fa', '#f472b6', '#fb923c',
  '#a78bfa', '#34d399', '#fbbf24', '#f87171',
]

function getColor(username) {
  let hash = 0
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function Avatar({ username, isYou }) {
  const color = getColor(username)
  const initials = username.slice(0, 2).toUpperCase()

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 group relative">
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-jakarta font-bold shrink-0"
        style={{ background: color + '33', color, border: `1.5px solid ${color}55` }}
      >
        {initials}
      </div>
      <span className="text-white/60 text-xs font-mono truncate max-w-[80px]">
        {username}
        {isYou && <span className="text-white/30"> (you)</span>}
      </span>
      {/* Online dot */}
      <div
        className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse"
        style={{ background: color }}
      />
    </div>
  )
}

export default function UserPresence({ connected }) {
  const { users } = useRoomStore()
  const { username } = useUserStore()

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Connection indicator */}
      <div className="flex items-center gap-1.5 mr-2">
        {connected ? (
          <>
            <Wifi size={12} className="text-[#5ed29c]" />
            <span className="text-[#5ed29c] text-[10px] font-jakarta font-semibold uppercase tracking-wider">
              Live
            </span>
          </>
        ) : (
          <>
            <WifiOff size={12} className="text-red-400" />
            <span className="text-red-400 text-[10px] font-jakarta font-semibold uppercase tracking-wider">
              Offline
            </span>
          </>
        )}
      </div>

      {/* Active users */}
      {users.map((user) => (
        <Avatar
          key={user.id}
          username={user.username}
          isYou={user.username === username}
        />
      ))}

      {/* Fallback: show self if no WS users yet */}
      {users.length === 0 && username && (
        <Avatar username={username} isYou />
      )}
    </div>
  )
}
