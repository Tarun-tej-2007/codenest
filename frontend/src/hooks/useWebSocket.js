import { useEffect, useRef, useCallback } from 'react'
import { wsService } from '../services/websocket.js'
import { useRoomStore, useEditorStore } from '../store/index.js'

export function useWebSocket(roomId, username) {
  const { setUsers, addUser, removeUser } = useRoomStore()
  const { updateFileContent } = useEditorStore()
  const debounceTimer = useRef(null)

  useEffect(() => {
    if (!roomId || !username) return

    // Connect
    wsService.connect(roomId, username)

    // Handle room state (initial sync)
    const offRoomState = wsService.on('room_state', (payload) => {
      if (payload.users) setUsers(payload.users)
      if (payload.files) {
        Object.entries(payload.files).forEach(([filename, content]) => {
          updateFileContent(filename, content)
        })
      }
    })

    // Handle code updates from others
    const offCodeUpdate = wsService.on('code_update', (payload) => {
      const { filename, content } = payload
      updateFileContent(filename, content)
    })

    // Handle user join
    const offUserJoined = wsService.on('user_joined', (payload) => {
      addUser(payload.user)
    })

    // Handle user leave
    const offUserLeft = wsService.on('user_left', (payload) => {
      removeUser(payload.userId)
    })

    // Handle users list update
    const offUsersUpdate = wsService.on('users_update', (payload) => {
      if (payload.users) setUsers(payload.users)
    })

    return () => {
      offRoomState()
      offCodeUpdate()
      offUserJoined()
      offUserLeft()
      offUsersUpdate()
      wsService.disconnect()
    }
  }, [roomId, username])

  // Debounced send for code changes
  const sendCodeUpdate = useCallback(
    (filename, content) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => {
        wsService.send('code_update', { filename, content })
      }, 150) // 150ms debounce
    },
    []
  )

  return { sendCodeUpdate, wsService }
}
