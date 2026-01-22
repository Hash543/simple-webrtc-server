<template>
  <div class="video-room">
    <!-- Main Video Area -->
    <div class="video-area">
      <!-- Remote Video (Full Screen) -->
      <div class="remote-video-container" v-if="mainStream">
        <video
          ref="remoteVideoRef"
          autoplay
          playsinline
          :srcObject="mainStream"
        />
        <div class="remote-label">{{ mainStreamName }}</div>
      </div>
      <div class="no-remote" v-else>
        <p>Waiting for others to join...</p>
        <p class="room-info">Room: {{ roomId }}</p>
      </div>

      <!-- Local Video (Picture-in-Picture) -->
      <div class="local-video-pip" @click="toggleLocalExpand">
        <video
          ref="localVideoRef"
          autoplay
          playsinline
          muted
          :srcObject="localStream"
        />
        <div class="pip-label">You</div>
      </div>
    </div>

    <!-- Control Bar -->
    <div class="control-bar">
      <button
        class="control-btn"
        :class="{ off: !isAudioEnabled }"
        @click="toggleAudio"
      >
        <svg v-if="isAudioEnabled" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 11c0 1.19-.34 2.3-.9 3.28l-1.23-1.23c.27-.62.44-1.32.44-2.05h1.69zm-4.02.17l-8-8L5.56 4.59l5.44 5.44V11c0 1.1.9 2 2 2 .08 0 .14-.02.21-.03l1.01 1.01c-.38.17-.79.32-1.22.32-1.93 0-3.5-1.57-3.5-3.5V9.5H8v1.5c0 2.21 1.79 4 4 4 .58 0 1.11-.13 1.6-.36l1.09 1.09c-.77.42-1.66.68-2.6.77V19h-2v2h6v-2h-2v-2.5c1.43-.19 2.71-.87 3.62-1.88l1.41 1.41 1.42-1.42L14.98 11.17zM12 4c-1.1 0-2 .9-2 2v.17l4 4V6c0-1.1-.9-2-2-2z"/>
        </svg>
      </button>

      <button
        class="control-btn"
        :class="{ off: !isVideoEnabled }"
        @click="toggleVideo"
      >
        <svg v-if="isVideoEnabled" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.55-.18L19.73 21 21 19.73 3.27 2z"/>
        </svg>
      </button>

      <button class="control-btn switch-camera" @click="switchCamera">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 12c0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3-3 1.34-3 3zm10-5h-3.17l-1.86-2H10.03L8.17 7H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm-5 12V17h-2v2H9v-2H7v-2h2v-2h2v2h2v2h2v2h-2z"/>
        </svg>
      </button>

      <button class="control-btn chat-btn" @click="showChat = !showChat">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
        </svg>
        <span class="badge" v-if="unreadMessages > 0">{{ unreadMessages }}</span>
      </button>

      <button class="control-btn leave-btn" @click="handleLeave">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" transform="rotate(45 12 12)"/>
        </svg>
      </button>
    </div>

    <!-- Chat Panel (Overlay) -->
    <div class="chat-overlay" v-if="showChat" @click.self="showChat = false">
      <div class="chat-panel">
        <div class="chat-header">
          <h3>Chat</h3>
          <button class="close-btn" @click="showChat = false">×</button>
        </div>
        <div class="messages" ref="messagesRef">
          <div v-for="(msg, index) in messages" :key="index" class="message">
            <span class="sender">{{ msg.senderName }}</span>
            <span class="text">{{ msg.message }}</span>
          </div>
        </div>
        <form class="chat-input" @submit.prevent="sendMessage">
          <input
            v-model="newMessage"
            type="text"
            placeholder="Type a message..."
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useSocket } from '../composables/useSocket'
import { useWebRTC } from '../composables/useWebRTC'

const props = defineProps({
  roomId: { type: String, required: true },
  username: { type: String, required: true }
})

const emit = defineEmits(['leave'])

const {
  connect, disconnect, joinRoom,
  sendOffer, sendAnswer, sendIceCandidate,
  sendChatMessage, on, off
} = useSocket()

const {
  localStream, remoteStreams,
  isAudioEnabled, isVideoEnabled,
  getLocalStream, createPeerConnection,
  createOffer, handleOffer, handleAnswer,
  handleIceCandidate, removePeer,
  toggleAudio, toggleVideo, switchCamera, cleanup
} = useWebRTC()

const localVideoRef = ref(null)
const remoteVideoRef = ref(null)
const messagesRef = ref(null)
const messages = ref([])
const newMessage = ref('')
const showChat = ref(false)
const unreadMessages = ref(0)
const peerNames = ref(new Map())

// Get main remote stream
const mainStream = computed(() => {
  const streams = Array.from(remoteStreams.value.values())
  return streams[0] || null
})

const mainStreamName = computed(() => {
  const entries = Array.from(remoteStreams.value.entries())
  if (entries.length > 0) {
    return peerNames.value.get(entries[0][0]) || 'Unknown'
  }
  return ''
})

// Watch for local stream changes
watch(localStream, (stream) => {
  if (localVideoRef.value && stream) {
    localVideoRef.value.srcObject = stream
  }
})

// Watch for main stream changes
watch(mainStream, (stream) => {
  if (remoteVideoRef.value && stream) {
    remoteVideoRef.value.srcObject = stream
  }
})

// Watch for new messages
watch(() => messages.value.length, async () => {
  if (!showChat.value) {
    unreadMessages.value++
  }
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
})

// Reset unread when chat opens
watch(showChat, (open) => {
  if (open) unreadMessages.value = 0
})

const onIceCandidateHandler = (peerId, candidate) => {
  sendIceCandidate(peerId, candidate)
}

const onTrackHandler = (peerId, stream) => {
  console.log('Received track from:', peerId)
}

const handleExistingUsers = async (users) => {
  for (const user of users) {
    peerNames.value.set(user.socketId, user.username)
    createPeerConnection(user.socketId, onIceCandidateHandler, onTrackHandler)
    const offer = await createOffer(user.socketId)
    sendOffer(user.socketId, offer)
  }
}

const handleUserJoined = ({ socketId, username }) => {
  peerNames.value.set(socketId, username)
  createPeerConnection(socketId, onIceCandidateHandler, onTrackHandler)
}

const handleUserLeft = ({ socketId }) => {
  peerNames.value.delete(socketId)
  removePeer(socketId)
}

const handleOfferReceived = async ({ senderId, senderName, offer }) => {
  peerNames.value.set(senderId, senderName)
  const answer = await handleOffer(senderId, offer, onIceCandidateHandler, onTrackHandler)
  sendAnswer(senderId, answer)
}

const handleAnswerReceived = async ({ senderId, answer }) => {
  await handleAnswer(senderId, answer)
}

const handleIceCandidateReceived = async ({ senderId, candidate }) => {
  await handleIceCandidate(senderId, candidate)
}

const handleChatMessage = (data) => {
  messages.value.push(data)
}

const sendMessage = () => {
  if (newMessage.value.trim()) {
    sendChatMessage(newMessage.value.trim())
    newMessage.value = ''
  }
}

const handleLeave = () => {
  cleanup()
  disconnect()
  emit('leave')
}

const toggleLocalExpand = () => {
  // Could implement expand/collapse local video
}

onMounted(async () => {
  try {
    await getLocalStream()
    connect()

    on('existing-users', handleExistingUsers)
    on('user-joined', handleUserJoined)
    on('user-left', handleUserLeft)
    on('offer', handleOfferReceived)
    on('answer', handleAnswerReceived)
    on('ice-candidate', handleIceCandidateReceived)
    on('chat-message', handleChatMessage)

    setTimeout(() => {
      joinRoom(props.roomId, props.username)
    }, 100)
  } catch (error) {
    console.error('Error initializing:', error)
    alert('Could not access camera/microphone. Please check permissions.')
  }
})

onUnmounted(() => {
  off('existing-users', handleExistingUsers)
  off('user-joined', handleUserJoined)
  off('user-left', handleUserLeft)
  off('offer', handleOfferReceived)
  off('answer', handleAnswerReceived)
  off('ice-candidate', handleIceCandidateReceived)
  off('chat-message', handleChatMessage)
  cleanup()
  disconnect()
})
</script>

<style scoped>
.video-room {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #000;
}

.video-area {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.remote-video-container {
  width: 100%;
  height: 100%;
}

.remote-video-container video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remote-label {
  position: absolute;
  bottom: 100px;
  left: 16px;
  padding: 6px 12px;
  background: rgba(0,0,0,0.6);
  border-radius: 8px;
  font-size: 14px;
  color: #fff;
}

.no-remote {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #888;
}

.room-info {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
}

.local-video-pip {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 100px;
  height: 140px;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #4a6cf7;
  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
}

.local-video-pip video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.pip-label {
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 8px;
  background: rgba(0,0,0,0.6);
  border-radius: 4px;
  font-size: 11px;
  color: #fff;
}

/* Control Bar */
.control-bar {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 16px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background: linear-gradient(transparent, rgba(0,0,0,0.9));
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border: none;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  color: #fff;
  cursor: pointer;
  position: relative;
}

.control-btn svg {
  width: 24px;
  height: 24px;
}

.control-btn.off {
  background: #dc3545;
}

.control-btn.leave-btn {
  background: #dc3545;
}

.control-btn.switch-camera {
  background: rgba(255,255,255,0.2);
}

.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #dc3545;
  border-radius: 9px;
  font-size: 11px;
  font-weight: bold;
  line-height: 18px;
  text-align: center;
}

/* Chat Overlay */
.chat-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 100;
  display: flex;
  align-items: flex-end;
}

.chat-panel {
  width: 100%;
  max-height: 70vh;
  background: #0f0f23;
  border-radius: 20px 20px 0 0;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #2a2a4a;
}

.chat-header h3 {
  font-size: 17px;
  color: #fff;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: #2a2a4a;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  min-height: 200px;
}

.message {
  margin-bottom: 12px;
}

.message .sender {
  font-size: 13px;
  font-weight: 600;
  color: #4a6cf7;
  margin-right: 8px;
}

.message .text {
  font-size: 15px;
  color: #ddd;
}

.chat-input {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #2a2a4a;
}

.chat-input input {
  flex: 1;
  padding: 12px 16px;
  font-size: 16px;
  border: none;
  border-radius: 20px;
  background: #1a1a2e;
  color: #fff;
  outline: none;
}

.chat-input button {
  padding: 12px 20px;
  border: none;
  border-radius: 20px;
  background: #4a6cf7;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}
</style>
