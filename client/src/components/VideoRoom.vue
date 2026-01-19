<template>
  <div class="video-room">
    <div class="room-header">
      <h2>Room: {{ roomId }}</h2>
      <span class="participant-count">{{ participantCount }} participant(s)</span>
    </div>

    <div class="main-content">
      <div class="video-section">
        <div class="video-grid" :class="gridClass">
          <VideoPlayer
            v-if="localStream"
            :stream="localStream"
            :username="username"
            :is-local="true"
          />
          <VideoPlayer
            v-for="[peerId, stream] in remoteStreams"
            :key="peerId"
            :stream="stream"
            :username="peerNames.get(peerId) || 'Unknown'"
          />
        </div>

        <ControlBar
          :is-audio-enabled="isAudioEnabled"
          :is-video-enabled="isVideoEnabled"
          :is-screen-sharing="isScreenSharing"
          @toggle-audio="toggleAudio"
          @toggle-video="toggleVideo"
          @toggle-screen="toggleScreenShare"
          @leave="handleLeave"
        />
      </div>

      <ChatPanel
        :messages="messages"
        @send="sendMessage"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSocket } from '../composables/useSocket'
import { useWebRTC } from '../composables/useWebRTC'
import VideoPlayer from './VideoPlayer.vue'
import ControlBar from './ControlBar.vue'
import ChatPanel from './ChatPanel.vue'

const props = defineProps({
  roomId: { type: String, required: true },
  username: { type: String, required: true }
})

const emit = defineEmits(['leave'])

const {
  connect,
  disconnect,
  joinRoom,
  sendOffer,
  sendAnswer,
  sendIceCandidate,
  sendChatMessage,
  on,
  off
} = useSocket()

const {
  localStream,
  remoteStreams,
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  getLocalStream,
  createPeerConnection,
  createOffer,
  handleOffer,
  handleAnswer,
  handleIceCandidate,
  removePeer,
  toggleAudio,
  toggleVideo,
  toggleScreenShare,
  cleanup
} = useWebRTC()

const messages = ref([])
const peerNames = ref(new Map())

const participantCount = computed(() => remoteStreams.value.size + 1)

const gridClass = computed(() => {
  const count = participantCount.value
  if (count === 1) return 'grid-1'
  if (count === 2) return 'grid-2'
  if (count <= 4) return 'grid-4'
  return 'grid-many'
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
  console.log(`${username} joined the room`)
  peerNames.value.set(socketId, username)
  createPeerConnection(socketId, onIceCandidateHandler, onTrackHandler)
}

const handleUserLeft = ({ socketId, username }) => {
  console.log(`${username} left the room`)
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

const sendMessage = (message) => {
  sendChatMessage(message)
}

const handleLeave = () => {
  cleanup()
  disconnect()
  emit('leave')
}

onMounted(async () => {
  try {
    await getLocalStream()
    connect()

    // Set up socket event listeners
    on('existing-users', handleExistingUsers)
    on('user-joined', handleUserJoined)
    on('user-left', handleUserLeft)
    on('offer', handleOfferReceived)
    on('answer', handleAnswerReceived)
    on('ice-candidate', handleIceCandidateReceived)
    on('chat-message', handleChatMessage)

    // Join room after connection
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
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #1a1a2e;
}

.room-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: #0f0f23;
  border-bottom: 1px solid #2a2a4a;
}

.room-header h2 {
  font-size: 18px;
  color: #fff;
}

.participant-count {
  font-size: 14px;
  color: #888;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.video-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.video-grid {
  flex: 1;
  display: grid;
  gap: 16px;
  padding: 8px;
}

.grid-1 {
  grid-template-columns: 1fr;
  max-width: 800px;
  margin: 0 auto;
}

.grid-2 {
  grid-template-columns: repeat(2, 1fr);
}

.grid-4 {
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
}

.grid-many {
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }

  .video-grid {
    grid-template-columns: 1fr;
  }

  .grid-2,
  .grid-4 {
    grid-template-columns: 1fr;
  }
}
</style>
