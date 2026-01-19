<template>
  <div class="control-bar">
    <button
      class="control-btn"
      :class="{ active: isAudioEnabled }"
      @click="$emit('toggle-audio')"
      :title="isAudioEnabled ? 'Mute' : 'Unmute'"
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
      :class="{ active: isVideoEnabled }"
      @click="$emit('toggle-video')"
      :title="isVideoEnabled ? 'Turn off camera' : 'Turn on camera'"
    >
      <svg v-if="isVideoEnabled" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="currentColor">
        <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.55-.18L19.73 21 21 19.73 3.27 2z"/>
      </svg>
    </button>

    <button
      class="control-btn"
      :class="{ active: isScreenSharing, 'screen-share': true }"
      @click="$emit('toggle-screen')"
      :title="isScreenSharing ? 'Stop sharing' : 'Share screen'"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zm-7-3.53v-2.19c-2.78 0-4.61.85-6 2.72.56-2.67 2.11-5.33 6-5.87V7l4 3.73-4 3.74z"/>
      </svg>
    </button>

    <button
      class="control-btn leave-btn"
      @click="$emit('leave')"
      title="Leave room"
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>
      </svg>
    </button>
  </div>
</template>

<script setup>
defineProps({
  isAudioEnabled: Boolean,
  isVideoEnabled: Boolean,
  isScreenSharing: Boolean
})

defineEmits(['toggle-audio', 'toggle-video', 'toggle-screen', 'leave'])
</script>

<style scoped>
.control-bar {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 20px;
  background: #0f0f23;
  border-radius: 12px;
  margin-top: 16px;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  background: #2a2a4a;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.control-btn:hover {
  background: #3a3a5a;
  transform: scale(1.05);
}

.control-btn.active {
  background: #4a6cf7;
}

.control-btn:not(.active):not(.leave-btn) {
  background: #dc3545;
}

.control-btn.screen-share:not(.active) {
  background: #2a2a4a;
}

.control-btn.screen-share.active {
  background: #28a745;
}

.control-btn svg {
  width: 24px;
  height: 24px;
}

.leave-btn {
  background: #dc3545;
}

.leave-btn:hover {
  background: #c82333;
}
</style>
