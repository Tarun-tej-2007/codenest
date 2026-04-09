const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

class WebSocketService {
  constructor() {
    this.socket = null
    this.roomId = null
    this.username = null
    this.listeners = new Map()
    this.reconnectTimer = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.isConnecting = false
  }

  connect(roomId, username) {
    if (this.isConnecting || (this.socket && this.socket.readyState === WebSocket.OPEN)) {
      return
    }

    this.roomId = roomId
    this.username = username
    this.isConnecting = true

    const url = `${WS_URL}/ws/${roomId}?username=${encodeURIComponent(username)}`

    try {
      this.socket = new WebSocket(url)

      this.socket.onopen = () => {
        console.log('[WS] Connected to room:', roomId)
        this.isConnecting = false
        this.reconnectAttempts = 0
        this.emit('connection', { status: 'connected' })
      }

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.emit(data.type, data.payload)
        } catch (e) {
          console.error('[WS] Parse error:', e)
        }
      }

      this.socket.onclose = (event) => {
        console.log('[WS] Connection closed:', event.code, event.reason)
        this.isConnecting = false
        this.emit('disconnection', { code: event.code })

        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this._scheduleReconnect()
        }
      }

      this.socket.onerror = (error) => {
        console.error('[WS] Error:', error)
        this.isConnecting = false
        this.emit('error', { error })
      }
    } catch (err) {
      this.isConnecting = false
      console.error('[WS] Failed to create WebSocket:', err)
    }
  }

  _scheduleReconnect() {
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000)
    this.reconnectAttempts++
    console.log(`[WS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)
    this.reconnectTimer = setTimeout(() => {
      this.connect(this.roomId, this.username)
    }, delay)
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.socket) {
      this.socket.close(1000, 'User left')
      this.socket = null
    }
    this.roomId = null
    this.username = null
    this.reconnectAttempts = 0
  }

  send(type, payload) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.warn('[WS] Cannot send — not connected')
      return false
    }
    try {
      this.socket.send(JSON.stringify({ type, payload }))
      return true
    } catch (err) {
      console.error('[WS] Send error:', err)
      return false
    }
  }

  // Event emitter methods
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event).add(callback)
    return () => this.off(event, callback)
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback)
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach((cb) => cb(data))
    }
  }

  isConnected() {
    return this.socket && this.socket.readyState === WebSocket.OPEN
  }
}

// Singleton instance
export const wsService = new WebSocketService()
