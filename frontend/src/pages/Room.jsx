import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Copy, Check, Share2 } from 'lucide-react'
import FileExplorer from '../components/editor/FileExplorer.jsx'
import CodeEditor from '../components/editor/CodeEditor.jsx'
import EditorToolbar from '../components/editor/EditorToolbar.jsx'
import UserPresence from '../components/editor/UserPresence.jsx'
import { useUserStore, useRoomStore } from '../store/index.js'
import { useWebSocket } from '../hooks/useWebSocket.js'
import { wsService } from '../services/websocket.js'

export default function Room() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { username, isLoggedIn } = useUserStore()
  const { clearRoom } = useRoomStore()

  const [connected, setConnected] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)

  // Redirect to home if no username
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/', { replace: true })
    }
  }, [isLoggedIn, navigate])

  // WebSocket hook
  const { sendCodeUpdate } = useWebSocket(
    isLoggedIn ? roomId : null,
    username
  )

  // Track connection state
  useEffect(() => {
    const offConn = wsService.on('connection', () => setConnected(true))
    const offDisc = wsService.on('disconnection', () => setConnected(false))
    return () => {
      offConn()
      offDisc()
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearRoom()
    }
  }, [])

  const handleCodeChange = (filename, content) => {
    sendCodeUpdate(filename, content)
  }

  const copyRoomCode = async () => {
    await navigator.clipboard.writeText(roomId)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  const copyShareLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  if (!isLoggedIn) return null

  return (
    <div className="flex flex-col h-screen bg-[#070b0a] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-[#0a100d] border-b border-white/5 shrink-0 flex-wrap gap-y-2">
        {/* Left: back + brand */}
        <Link
          to="/"
          className="flex items-center gap-1.5 text-white/40 hover:text-white/80 transition-colors text-xs font-jakarta"
        >
          <ArrowLeft size={13} />
          Home
        </Link>
        <div className="h-4 w-px bg-white/10" />
        <span className="font-jakarta font-bold text-white text-sm">
          Code<span className="text-[#5ed29c]">Nest</span>
        </span>

        {/* Room code */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/10 ml-2">
          <span className="text-white/30 text-[10px] font-jakarta uppercase tracking-widest">Room</span>
          <span className="text-white font-mono text-xs font-semibold">{roomId}</span>
          <button
            onClick={copyRoomCode}
            className="text-white/30 hover:text-[#5ed29c] transition-colors ml-1"
          >
            {codeCopied ? <Check size={11} className="text-[#5ed29c]" /> : <Copy size={11} />}
          </button>
        </div>

        {/* Share link */}
        <button
          onClick={copyShareLink}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#5ed29c]/10 border border-[#5ed29c]/20 text-[#5ed29c] text-xs font-jakarta hover:bg-[#5ed29c]/20 transition-all"
        >
          <Share2 size={11} />
          Share
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* User presence */}
        <UserPresence connected={connected} />
      </div>

      {/* Editor layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* File sidebar */}
        <div className="w-48 shrink-0 overflow-hidden hidden sm:block">
          <FileExplorer />
        </div>

        {/* Main editor */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <EditorToolbar />
          <div className="flex-1 overflow-hidden">
            <CodeEditor onCodeChange={handleCodeChange} />
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center gap-4 px-4 py-1.5 bg-[#080e0b] border-t border-white/5 shrink-0">
        <div className="flex items-center gap-1.5">
          <div
            className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-[#5ed29c] animate-pulse' : 'bg-red-500'}`}
          />
          <span className={`text-[10px] font-mono ${connected ? 'text-[#5ed29c]' : 'text-red-400'}`}>
            {connected ? 'Connected' : 'Reconnecting...'}
          </span>
        </div>
        <span className="text-white/20 text-[10px] font-mono ml-auto">
          Last-write-wins · Debounced 150ms
        </span>
      </div>
    </div>
  )
}
