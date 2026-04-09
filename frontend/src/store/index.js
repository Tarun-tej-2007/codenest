import { create } from 'zustand'

// ── User Store ──────────────────────────────────────────────
export const useUserStore = create((set) => ({
  username: '',
  setUsername: (name) => set({ username: name }),
  isLoggedIn: false,
  login: (name) => set({ username: name, isLoggedIn: true }),
  logout: () => set({ username: '', isLoggedIn: false }),
}))

// ── Room Store ───────────────────────────────────────────────
export const useRoomStore = create((set) => ({
  roomId: null,
  users: [],
  setRoomId: (id) => set({ roomId: id }),
  setUsers: (users) => set({ users }),
  addUser: (user) =>
    set((state) => ({
      users: state.users.find((u) => u.id === user.id)
        ? state.users
        : [...state.users, user],
    })),
  removeUser: (userId) =>
    set((state) => ({
      users: state.users.filter((u) => u.id !== userId),
    })),
  clearRoom: () => set({ roomId: null, users: [] }),
}))

// ── Editor Store ─────────────────────────────────────────────
export const useEditorStore = create((set) => ({
  // Files map: { [filename]: content }
  files: {
    'main.js': '// Welcome to CodeNest!\n// Start coding collaboratively...\n\nconsole.log("Hello, CodeNest!");\n',
    'index.html': '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>My App</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n  <script src="main.js"></script>\n</body>\n</html>\n',
    'styles.css': '/* Global Styles */\nbody {\n  margin: 0;\n  font-family: sans-serif;\n  background: #070b0a;\n  color: #fff;\n}\n',
  },
  activeFile: 'main.js',
  language: 'javascript',

  setActiveFile: (filename) =>
    set((state) => ({
      activeFile: filename,
      language: getLanguage(filename),
    })),

  updateFileContent: (filename, content) =>
    set((state) => ({
      files: { ...state.files, [filename]: content },
    })),

  addFile: (filename) =>
    set((state) => ({
      files: { ...state.files, [filename]: '' },
      activeFile: filename,
      language: getLanguage(filename),
    })),

  deleteFile: (filename) =>
    set((state) => {
      const newFiles = { ...state.files }
      delete newFiles[filename]
      const keys = Object.keys(newFiles)
      return {
        files: newFiles,
        activeFile: keys.length > 0 ? keys[0] : '',
        language: keys.length > 0 ? getLanguage(keys[0]) : 'plaintext',
      }
    }),

  setLanguage: (lang) => set({ language: lang }),
}))

// ── Helpers ──────────────────────────────────────────────────
function getLanguage(filename) {
  const ext = filename.split('.').pop().toLowerCase()
  const map = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    html: 'html',
    css: 'css',
    json: 'json',
    py: 'python',
    md: 'markdown',
    rs: 'rust',
    go: 'go',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    sh: 'shell',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'toml',
  }
  return map[ext] || 'plaintext'
}
