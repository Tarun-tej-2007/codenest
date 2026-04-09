import React, { useRef, useCallback } from 'react'
import MonacoEditor from '@monaco-editor/react'
import { useEditorStore } from '../../store/index.js'

const MONACO_OPTIONS = {
  fontSize: 14,
  fontFamily: '"Fira Code", "Cascadia Code", "JetBrains Mono", monospace',
  fontLigatures: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 16, bottom: 16 },
  lineNumbers: 'on',
  renderLineHighlight: 'gutter',
  cursorBlinking: 'smooth',
  cursorSmoothCaretAnimation: 'on',
  smoothScrolling: true,
  formatOnPaste: true,
  formatOnType: true,
  tabSize: 2,
  wordWrap: 'on',
  theme: 'codenest-dark',
}

function defineTheme(monaco) {
  monaco.editor.defineTheme('codenest-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '3d5a47', fontStyle: 'italic' },
      { token: 'keyword', foreground: '5ed29c' },
      { token: 'string', foreground: 'a8d5b5' },
      { token: 'number', foreground: '80cfa4' },
      { token: 'type', foreground: '7ee8b0' },
      { token: 'function', foreground: 'b8f0d4' },
      { token: 'variable', foreground: 'e8f8ef' },
    ],
    colors: {
      'editor.background': '#080e0b',
      'editor.foreground': '#d4f0e4',
      'editorLineNumber.foreground': '#2a4035',
      'editorLineNumber.activeForeground': '#5ed29c',
      'editor.lineHighlightBackground': '#0d1a14',
      'editor.selectionBackground': '#5ed29c22',
      'editor.inactiveSelectionBackground': '#5ed29c11',
      'editorCursor.foreground': '#5ed29c',
      'editorIndentGuide.background': '#0d1a14',
      'editorIndentGuide.activeBackground': '#1a3028',
      'scrollbarSlider.background': '#1a3028',
      'scrollbarSlider.hoverBackground': '#2a4a38',
    },
  })
}

export default function CodeEditor({ onCodeChange }) {
  const { files, activeFile, language, updateFileContent } = useEditorStore()
  const editorRef = useRef(null)

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
    defineTheme(monaco)
    monaco.editor.setTheme('codenest-dark')
  }

  const handleChange = useCallback(
    (value) => {
      if (value === undefined) return
      updateFileContent(activeFile, value)
      if (onCodeChange) onCodeChange(activeFile, value)
    },
    [activeFile, updateFileContent, onCodeChange]
  )

  const currentContent = files[activeFile] ?? ''

  return (
    <div className="h-full w-full bg-[#080e0b]">
      <MonacoEditor
        height="100%"
        language={language}
        value={currentContent}
        onChange={handleChange}
        onMount={handleEditorDidMount}
        options={MONACO_OPTIONS}
        theme="codenest-dark"
        loading={
          <div className="flex items-center justify-center h-full bg-[#080e0b]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[#5ed29c]/30 border-t-[#5ed29c] rounded-full animate-spin" />
              <span className="text-white/30 font-mono text-xs">Loading editor...</span>
            </div>
          </div>
        }
      />
    </div>
  )
}
