import React, { useState } from 'react'
import { Plus, Trash2, FileCode, File } from 'lucide-react'
import { useEditorStore } from '../../store/index.js'

function getFileIcon(filename) {
  const ext = filename.split('.').pop().toLowerCase()
  const colorMap = {
    js: 'text-yellow-400',
    jsx: 'text-blue-400',
    ts: 'text-blue-500',
    tsx: 'text-blue-500',
    html: 'text-orange-400',
    css: 'text-pink-400',
    json: 'text-yellow-300',
    py: 'text-green-400',
    md: 'text-gray-400',
    rs: 'text-orange-500',
    go: 'text-cyan-400',
  }
  return colorMap[ext] || 'text-white/50'
}

export default function FileExplorer() {
  const { files, activeFile, setActiveFile, addFile, deleteFile } = useEditorStore()
  const [newFileName, setNewFileName] = useState('')
  const [showInput, setShowInput] = useState(false)

  const handleAddFile = (e) => {
    e.preventDefault()
    const name = newFileName.trim()
    if (!name) return
    if (files[name]) {
      alert('File already exists.')
      return
    }
    addFile(name)
    setNewFileName('')
    setShowInput(false)
  }

  const handleDelete = (e, filename) => {
    e.stopPropagation()
    if (Object.keys(files).length === 1) {
      alert('Cannot delete the last file.')
      return
    }
    if (confirm(`Delete "${filename}"?`)) {
      deleteFile(filename)
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#0a100d] border-r border-white/5">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <span className="text-white/40 font-jakarta font-semibold text-[10px] uppercase tracking-widest">
          Files
        </span>
        <button
          onClick={() => setShowInput(!showInput)}
          className="text-white/40 hover:text-[#5ed29c] transition-colors p-0.5"
          title="New file"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* New file input */}
      {showInput && (
        <form onSubmit={handleAddFile} className="px-3 py-2 border-b border-white/5">
          <input
            autoFocus
            type="text"
            placeholder="filename.js"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onBlur={() => {
              if (!newFileName.trim()) setShowInput(false)
            }}
            className="w-full bg-white/5 border border-[#5ed29c]/40 rounded-lg px-3 py-1.5 text-white font-mono text-xs placeholder:text-white/25 focus:outline-none"
          />
        </form>
      )}

      {/* File list */}
      <div className="flex-1 overflow-y-auto py-1">
        {Object.keys(files).map((filename) => (
          <div
            key={filename}
            onClick={() => setActiveFile(filename)}
            className={`group flex items-center justify-between px-4 py-2 cursor-pointer transition-colors duration-100 ${
              activeFile === filename
                ? 'bg-[#5ed29c]/10 border-l-2 border-[#5ed29c]'
                : 'hover:bg-white/5 border-l-2 border-transparent'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <FileCode size={13} className={getFileIcon(filename)} />
              <span
                className={`font-mono text-xs truncate ${
                  activeFile === filename ? 'text-white' : 'text-white/60'
                }`}
              >
                {filename}
              </span>
            </div>
            <button
              onClick={(e) => handleDelete(e, filename)}
              className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all p-0.5 ml-1 shrink-0"
              title="Delete file"
            >
              <Trash2 size={11} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
