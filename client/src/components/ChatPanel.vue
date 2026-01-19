<template>
  <div class="chat-panel">
    <div class="chat-header">
      <h3>Chat</h3>
    </div>

    <div class="messages" ref="messagesRef">
      <div
        v-for="(msg, index) in messages"
        :key="index"
        class="message"
      >
        <div class="message-header">
          <span class="sender">{{ msg.senderName }}</span>
          <span class="time">{{ formatTime(msg.timestamp) }}</span>
        </div>
        <div class="message-content">{{ msg.message }}</div>
      </div>
      <div v-if="messages.length === 0" class="no-messages">
        No messages yet. Start the conversation!
      </div>
    </div>

    <form class="chat-input" @submit.prevent="handleSend">
      <input
        v-model="newMessage"
        type="text"
        placeholder="Type a message..."
        maxlength="500"
      />
      <button type="submit" :disabled="!newMessage.trim()">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
        </svg>
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  messages: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['send'])

const newMessage = ref('')
const messagesRef = ref(null)

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const handleSend = () => {
  if (newMessage.value.trim()) {
    emit('send', newMessage.value.trim())
    newMessage.value = ''
  }
}

// Auto-scroll to bottom when new messages arrive
watch(
  () => props.messages.length,
  async () => {
    await nextTick()
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  }
)
</script>

<style scoped>
.chat-panel {
  display: flex;
  flex-direction: column;
  width: 320px;
  background: #0f0f23;
  border-left: 1px solid #2a2a4a;
}

.chat-header {
  padding: 16px 20px;
  border-bottom: 1px solid #2a2a4a;
}

.chat-header h3 {
  font-size: 16px;
  color: #fff;
  margin: 0;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.message {
  margin-bottom: 16px;
  padding: 12px;
  background: #1a1a2e;
  border-radius: 8px;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.sender {
  font-size: 13px;
  font-weight: 600;
  color: #4a6cf7;
}

.time {
  font-size: 11px;
  color: #666;
}

.message-content {
  font-size: 14px;
  color: #ddd;
  word-break: break-word;
}

.no-messages {
  text-align: center;
  color: #666;
  font-size: 14px;
  padding: 40px 20px;
}

.chat-input {
  display: flex;
  gap: 8px;
  padding: 16px;
  border-top: 1px solid #2a2a4a;
}

.chat-input input {
  flex: 1;
  padding: 12px 16px;
  font-size: 14px;
  border: 2px solid #2a2a4a;
  border-radius: 8px;
  background: #1a1a2e;
  color: #fff;
  outline: none;
}

.chat-input input:focus {
  border-color: #4a6cf7;
}

.chat-input input::placeholder {
  color: #555;
}

.chat-input button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 8px;
  background: #4a6cf7;
  color: #fff;
  cursor: pointer;
  transition: background 0.2s;
}

.chat-input button:hover:not(:disabled) {
  background: #3a5ce7;
}

.chat-input button:disabled {
  background: #2a2a4a;
  cursor: not-allowed;
}

.chat-input button svg {
  width: 20px;
  height: 20px;
}

@media (max-width: 768px) {
  .chat-panel {
    width: 100%;
    max-height: 300px;
    border-left: none;
    border-top: 1px solid #2a2a4a;
  }
}
</style>
