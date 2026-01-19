<template>
  <div class="join-container">
    <div class="join-card">
      <h1>WebRTC Video Chat</h1>
      <p class="subtitle">Join a room to start video chatting</p>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="username">Your Name</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="Enter your name"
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
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.join-card {
  background: #0f0f23;
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 400px;
}

h1 {
  margin-bottom: 8px;
  font-size: 28px;
  text-align: center;
  color: #fff;
}

.subtitle {
  margin-bottom: 32px;
  text-align: center;
  color: #888;
  font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #aaa;
}

input {
  width: 100%;
  padding: 14px 16px;
  font-size: 16px;
  border: 2px solid #2a2a4a;
  border-radius: 8px;
  background: #1a1a2e;
  color: #fff;
  outline: none;
  transition: border-color 0.2s;
}

input:focus {
  border-color: #4a6cf7;
}

input::placeholder {
  color: #555;
}

.join-btn {
  width: 100%;
  padding: 14px;
  margin-top: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #4a6cf7 0%, #6366f1 100%);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.join-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(74, 108, 247, 0.4);
}

.join-btn:active {
  transform: translateY(0);
}
</style>
