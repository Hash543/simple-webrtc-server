<template>
  <div class="video-player" :class="{ local: isLocal }">
    <video
      ref="videoRef"
      :muted="isLocal"
      autoplay
      playsinline
    />
    <div class="video-label">
      <span class="username">{{ username }}</span>
      <span v-if="isLocal" class="local-tag">You</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  stream: {
    type: MediaStream,
    default: null
  },
  username: {
    type: String,
    default: 'Unknown'
  },
  isLocal: {
    type: Boolean,
    default: false
  }
})

const videoRef = ref(null)

const attachStream = () => {
  if (videoRef.value && props.stream) {
    videoRef.value.srcObject = props.stream
  }
}

onMounted(() => {
  attachStream()
})

watch(() => props.stream, () => {
  attachStream()
})
</script>

<style scoped>
.video-player {
  position: relative;
  background: #0f0f23;
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
}

.video-player.local {
  border: 2px solid #4a6cf7;
}

video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.video-label {
  position: absolute;
  bottom: 12px;
  left: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 6px;
  backdrop-filter: blur(4px);
}

.username {
  font-size: 14px;
  color: #fff;
}

.local-tag {
  font-size: 12px;
  padding: 2px 6px;
  background: #4a6cf7;
  border-radius: 4px;
  color: #fff;
}
</style>
