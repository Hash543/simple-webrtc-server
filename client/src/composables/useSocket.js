import { ref, onUnmounted } from 'vue'
import { io } from 'socket.io-client'

export function useSocket() {
  const socket = ref(null)
  const connected = ref(false)

  const connect = () => {
    // Production: use VITE_SERVER_URL env variable
    // Development: separate server on port 3000
    const isDev = window.location.port === '5173'
    const serverUrl = isDev
      ? `https://${window.location.hostname}:3000`
      : (import.meta.env.VITE_SERVER_URL || 'https://webrtc-server.megabit.tw')

    console.log('Connecting to signaling server:', serverUrl)
    socket.value = io(serverUrl)

    socket.value.on('connect', () => {
      connected.value = true
      console.log('Connected to signaling server')
    })

    socket.value.on('disconnect', () => {
      connected.value = false
      console.log('Disconnected from signaling server')
    })
  }

  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
      connected.value = false
    }
  }

  const joinRoom = (roomId, username) => {
    if (socket.value) {
      socket.value.emit('join-room', { roomId, username })
    }
  }

  const sendOffer = (targetId, offer) => {
    if (socket.value) {
      socket.value.emit('offer', { targetId, offer })
    }
  }

  const sendAnswer = (targetId, answer) => {
    if (socket.value) {
      socket.value.emit('answer', { targetId, answer })
    }
  }

  const sendIceCandidate = (targetId, candidate) => {
    if (socket.value) {
      socket.value.emit('ice-candidate', { targetId, candidate })
    }
  }

  const sendChatMessage = (message) => {
    if (socket.value) {
      socket.value.emit('chat-message', message)
    }
  }

  const on = (event, callback) => {
    if (socket.value) {
      socket.value.on(event, callback)
    }
  }

  const off = (event, callback) => {
    if (socket.value) {
      socket.value.off(event, callback)
    }
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    socket,
    connected,
    connect,
    disconnect,
    joinRoom,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    sendChatMessage,
    on,
    off
  }
}
