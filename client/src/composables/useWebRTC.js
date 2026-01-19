import { ref, onUnmounted } from 'vue'

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
}

export function useWebRTC() {
  const localStream = ref(null)
  const screenStream = ref(null)
  const peers = ref(new Map())
  const remoteStreams = ref(new Map())
  const isAudioEnabled = ref(true)
  const isVideoEnabled = ref(true)
  const isScreenSharing = ref(false)

  // Get local media stream
  const getLocalStream = async () => {
    try {
      localStream.value = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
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

    // Add local tracks to peer connection
    if (localStream.value) {
      localStream.value.getTracks().forEach(track => {
        pc.addTrack(track, localStream.value)
      })
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        onIceCandidate(peerId, event.candidate)
      }
    }

    // Handle incoming tracks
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

  // Create offer for a peer
  const createOffer = async (peerId) => {
    const pc = peers.value.get(peerId)
    if (!pc) return null

    const offer = await pc.createOffer()
    await pc.setLocalDescription(offer)
    return offer
  }

  // Handle incoming offer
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

  // Handle incoming answer
  const handleAnswer = async (peerId, answer) => {
    const pc = peers.value.get(peerId)
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer))
    }
  }

  // Handle incoming ICE candidate
  const handleIceCandidate = async (peerId, candidate) => {
    const pc = peers.value.get(peerId)
    if (pc) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate))
    }
  }

  // Remove peer connection
  const removePeer = (peerId) => {
    const pc = peers.value.get(peerId)
    if (pc) {
      pc.close()
      peers.value.delete(peerId)
    }
    remoteStreams.value.delete(peerId)
    remoteStreams.value = new Map(remoteStreams.value)
  }

  // Toggle audio
  const toggleAudio = () => {
    if (localStream.value) {
      const audioTrack = localStream.value.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        isAudioEnabled.value = audioTrack.enabled
      }
    }
  }

  // Toggle video
  const toggleVideo = () => {
    if (localStream.value) {
      const videoTrack = localStream.value.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        isVideoEnabled.value = videoTrack.enabled
      }
    }
  }

  // Start screen sharing
  const startScreenShare = async () => {
    try {
      screenStream.value = await navigator.mediaDevices.getDisplayMedia({
        video: true
      })

      const screenTrack = screenStream.value.getVideoTracks()[0]

      // Replace video track in all peer connections
      peers.value.forEach((pc) => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video')
        if (sender) {
          sender.replaceTrack(screenTrack)
        }
      })

      // Handle screen share stop
      screenTrack.onended = () => {
        stopScreenShare()
      }

      isScreenSharing.value = true
      return screenStream.value
    } catch (error) {
      console.error('Error starting screen share:', error)
      throw error
    }
  }

  // Stop screen sharing
  const stopScreenShare = () => {
    if (screenStream.value) {
      screenStream.value.getTracks().forEach(track => track.stop())
      screenStream.value = null
    }

    // Restore camera video track
    if (localStream.value) {
      const videoTrack = localStream.value.getVideoTracks()[0]
      peers.value.forEach((pc) => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video')
        if (sender && videoTrack) {
          sender.replaceTrack(videoTrack)
        }
      })
    }

    isScreenSharing.value = false
  }

  // Toggle screen share
  const toggleScreenShare = async () => {
    if (isScreenSharing.value) {
      stopScreenShare()
    } else {
      await startScreenShare()
    }
  }

  // Cleanup
  const cleanup = () => {
    if (localStream.value) {
      localStream.value.getTracks().forEach(track => track.stop())
      localStream.value = null
    }

    if (screenStream.value) {
      screenStream.value.getTracks().forEach(track => track.stop())
      screenStream.value = null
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
    screenStream,
    peers,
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
  }
}
