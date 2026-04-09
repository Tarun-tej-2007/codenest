import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import FileExplorer from '../components/editor/FileExplorer.jsx'
import CodeEditor from '../components/editor/CodeEditor.jsx'
import EditorToolbar from '../components/editor/EditorToolbar.jsx'

export default function Editor() {
  return (
    <div className="flex flex-col h-screen bg-[#070b0a] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center gap-4 px-4 py-3 bg-[#0a100d] border-b border-white/5 shrink-0">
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
        <span className="ml-auto text-white/20 text-xs font-mono">Solo Mode</span>
      </div>

      {/* Editor layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* File sidebar */}
        <div className="w-48 shrink-0 overflow-hidden">
          <FileExplorer />
        </div>

        {/* Editor area */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <EditorToolbar />
          <div className="flex-1 overflow-hidden">
            <CodeEditor />
          </div>
        </div>
      </div>
    </div>
  )
}
