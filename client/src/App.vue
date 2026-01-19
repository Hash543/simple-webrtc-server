<template>
  <div class="app">
    <JoinRoom v-if="!inRoom" @join="handleJoin" />
    <VideoRoom
      v-else
      :room-id="roomId"
      :username="username"
      @leave="handleLeave"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import JoinRoom from './components/JoinRoom.vue'
import VideoRoom from './components/VideoRoom.vue'

const inRoom = ref(false)
const roomId = ref('')
const username = ref('')

const handleJoin = ({ room, name }) => {
  roomId.value = room
  username.value = name
  inRoom.value = true
}

const handleLeave = () => {
  inRoom.value = false
  roomId.value = ''
  username.value = ''
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: #1a1a2e;
  color: #eee;
  min-height: 100vh;
}

.app {
  min-height: 100vh;
}
</style>
