import { ref, onUnmounted } from 'vue'
import { io } from 'socket.io-client'

// Production server URL
const SERVER_URL = 'https://webrtc-server.megabit.tw'

export function useSocket() {
  const socket = ref(null)
  const connected = ref(false)

  const connect = () => {
    console.log('Connecting to signaling server:', SERVER_URL)
    socket.value = io(SERVER_URL, {
      transports: ['websocket', 'polling']
    })

    socket.value.on('connect', () => {
      connected.value = true
      console.log('Connected to signaling server')
    })

    socket.value.on('disconnect', () => {
      connected.value = false
      console.log('Disconnected from signaling server')
    })

    socket.value.on('connect_error', (error) => {
      console.error('Connection error:', error)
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
