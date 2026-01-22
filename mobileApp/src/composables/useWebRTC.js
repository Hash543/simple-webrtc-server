import { ref, onUnmounted } from 'vue'

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
}

export function useWebRTC() {
  const localStream = ref(null)
  const peers = ref(new Map())
  const remoteStreams = ref(new Map())
  const isAudioEnabled = ref(true)
  const isVideoEnabled = ref(true)
  const isFrontCamera = ref(true)

  // Get local media stream
  const getLocalStream = async () => {
    try {
      localStream.value = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: isFrontCamera.value ? 'user' : 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      })
      return localStream.value
    } catch (error) {
      console.error('Error getting local stream:', error)
      throw error
    }
  }

  // Create peer connection for a specific user
  const createPeerConnection = (peerId, onIceCandidate, onTrack) => {
    const pc = new RTCPeerConnection(ICE_SERVERS)

    if (localStream.value) {
      localStream.value.getTracks().forEach(track => {
        pc.addTrack(track, localStream.value)
      })
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        onIceCandidate(peerId, event.candidate)
      }
    }

    pc.ontrack = (event) => {
      const [stream] = event.streams
      remoteStreams.value.set(peerId, stream)
      remoteStreams.value = new Map(remoteStreams.value)
      if (onTrack) onTrack(peerId, stream)
    }

    pc.oniceconnectionstatechange = () => {
      console.log(`ICE connection state with ${peerId}:`, pc.iceConnectionState)
    }

    peers.value.set(peerId, pc)
    return pc
  }

  const createOffer = async (peerId) => {
    const pc = peers.value.get(peerId)
    if (!pc) return null

    const offer = await pc.createOffer()
    await pc.setLocalDescription(offer)
    return offer
  }

  const handleOffer = async (peerId, offer, onIceCandidate, onTrack) => {
    let pc = peers.value.get(peerId)
    if (!pc) {
      pc = createPeerConnection(peerId, onIceCandidate, onTrack)
    }

    await pc.setRemoteDescription(new RTCSessionDescription(offer))
    const answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)
    return answer
  }

  const handleAnswer = async (peerId, answer) => {
    const pc = peers.value.get(peerId)
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer))
    }
  }

  const handleIceCandidate = async (peerId, candidate) => {
    const pc = peers.value.get(peerId)
    if (pc) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate))
    }
  }

  const removePeer = (peerId) => {
    const pc = peers.value.get(peerId)
    if (pc) {
      pc.close()
      peers.value.delete(peerId)
    }
    remoteStreams.value.delete(peerId)
    remoteStreams.value = new Map(remoteStreams.value)
  }

  const toggleAudio = () => {
    if (localStream.value) {
      const audioTrack = localStream.value.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        isAudioEnabled.value = audioTrack.enabled
      }
    }
  }

  const toggleVideo = () => {
    if (localStream.value) {
      const videoTrack = localStream.value.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        isVideoEnabled.value = videoTrack.enabled
      }
    }
  }

  // Switch between front and back camera
  const switchCamera = async () => {
    if (!localStream.value) return

    // Stop current video track
    const currentVideoTrack = localStream.value.getVideoTracks()[0]
    if (currentVideoTrack) {
      currentVideoTrack.stop()
    }

    // Toggle camera
    isFrontCamera.value = !isFrontCamera.value

    try {
      // Get new video stream
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: isFrontCamera.value ? 'user' : 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })

      const newVideoTrack = newStream.getVideoTracks()[0]

      // Replace track in local stream
      localStream.value.removeTrack(currentVideoTrack)
      localStream.value.addTrack(newVideoTrack)

      // Replace track in all peer connections
      peers.value.forEach((pc) => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video')
        if (sender) {
          sender.replaceTrack(newVideoTrack)
        }
      })
    } catch (error) {
      console.error('Error switching camera:', error)
      // Revert camera state if failed
      isFrontCamera.value = !isFrontCamera.value
    }
  }

  const cleanup = () => {
    if (localStream.value) {
      localStream.value.getTracks().forEach(track => track.stop())
      localStream.value = null
    }

    peers.value.forEach((pc) => pc.close())
    peers.value.clear()
    remoteStreams.value.clear()
  }

  onUnmounted(() => {
    cleanup()
  })

  return {
    localStream,
    peers,
    remoteStreams,
    isAudioEnabled,
    isVideoEnabled,
    isFrontCamera,
    getLocalStream,
    createPeerConnection,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    removePeer,
    toggleAudio,
    toggleVideo,
    switchCamera,
    cleanup
  }
}
