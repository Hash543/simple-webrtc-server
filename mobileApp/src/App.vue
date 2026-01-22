<template>
  <div class="app" :class="{ 'keyboard-open': keyboardOpen }">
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
const keyboardOpen = ref(false)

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
  -webkit-tap-highlight-color: transparent;
}

html, body {
  height: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background: #1a1a2e;
  color: #eee;
}

.app {
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}

.keyboard-open {
  height: auto;
  min-height: 100vh;
}

/* Prevent pull-to-refresh */
body {
  overscroll-behavior: none;
}
</style>
