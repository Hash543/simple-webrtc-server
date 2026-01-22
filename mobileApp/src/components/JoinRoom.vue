<template>
  <div class="join-container">
    <div class="join-card">
      <div class="logo">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
        </svg>
      </div>
      <h1>WebRTC Chat</h1>
      <p class="subtitle">Join a room to start video chatting</p>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="username">Your Name</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="Enter your name"
            autocomplete="off"
            required
          />
        </div>

        <div class="form-group">
          <label for="roomId">Room ID</label>
          <input
            id="roomId"
            v-model="roomId"
            type="text"
            placeholder="Enter room ID"
            autocomplete="off"
            required
          />
        </div>

        <button type="submit" class="join-btn">
          Join Room
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['join'])

const username = ref('')
const roomId = ref('')

const handleSubmit = () => {
  if (username.value.trim() && roomId.value.trim()) {
    emit('join', {
      name: username.value.trim(),
      room: roomId.value.trim()
    })
  }
}
</script>

<style scoped>
.join-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.join-card {
  background: #0f0f23;
  padding: 32px 24px;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 360px;
}

.logo {
  width: 60px;
  height: 60px;
  margin: 0 auto 16px;
  padding: 14px;
  background: linear-gradient(135deg, #4a6cf7 0%, #6366f1 100%);
  border-radius: 16px;
  color: #fff;
}

.logo svg {
  width: 100%;
  height: 100%;
}

h1 {
  margin-bottom: 8px;
  font-size: 24px;
  text-align: center;
  color: #fff;
}

.subtitle {
  margin-bottom: 28px;
  text-align: center;
  color: #888;
  font-size: 14px;
}

.form-group {
  margin-bottom: 18px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #aaa;
}

input {
  width: 100%;
  padding: 16px;
  font-size: 16px;
  border: 2px solid #2a2a4a;
  border-radius: 12px;
  background: #1a1a2e;
  color: #fff;
  outline: none;
  transition: border-color 0.2s;
  -webkit-appearance: none;
}

input:focus {
  border-color: #4a6cf7;
}

input::placeholder {
  color: #555;
}

.join-btn {
  width: 100%;
  padding: 16px;
  margin-top: 8px;
  font-size: 17px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #4a6cf7 0%, #6366f1 100%);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s, opacity 0.2s;
  -webkit-appearance: none;
}

.join-btn:active {
  transform: scale(0.98);
  opacity: 0.9;
}
</style>
