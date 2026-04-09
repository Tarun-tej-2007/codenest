import React, { useState } from 'react'
import { Copy, Check, ChevronDown } from 'lucide-react'
import { useEditorStore } from '../../store/index.js'

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'html', 'css',
  'json', 'rust', 'go', 'java', 'cpp', 'c', 'shell',
  'markdown', 'yaml', 'toml', 'plaintext',
]

export default function EditorToolbar() {
  const { activeFile, language, setLanguage, files } = useEditorStore()
  const [copied, setCopied] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  const handleCopy = async () => {
    const content = files[activeFile] || ''
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-[#0a100d] border-b border-white/5 shrink-0">
      {/* Active file name */}
      <div className="flex items-center gap-2">
        <span className="text-white/50 font-mono text-xs">{activeFile}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#5ed29c] animate-pulse" />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {/* Language selector */}
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-white/50 text-xs font-mono hover:bg-white/10 transition-colors"
          >
            {language}
            <ChevronDown size={11} />
          </button>

          {langOpen && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-[#0d1612] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-56 overflow-y-auto">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang)
                    setLangOpen(false)
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-mono transition-colors ${
                    lang === language
                      ? 'bg-[#5ed29c]/10 text-[#5ed29c]'
                      : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-white/50 text-xs font-mono hover:bg-white/10 transition-all"
        >
          {copied ? (
            <>
              <Check size={11} className="text-[#5ed29c]" />
              <span className="text-[#5ed29c]">Copied</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              Copy
            </>
          )}
        </button>
      </div>
    </div>
  )
}
