const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST']
  }
});

// Store room information
const rooms = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join room
  socket.on('join-room', ({ roomId, username }) => {
    socket.join(roomId);

    // Initialize room if not exists
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }

    const room = rooms.get(roomId);

    // Store user info
    room.set(socket.id, { username, socketId: socket.id });
    socket.roomId = roomId;
    socket.username = username;

    // Get existing users in room
    const existingUsers = Array.from(room.entries())
      .filter(([id]) => id !== socket.id)
      .map(([id, user]) => ({ socketId: id, username: user.username }));

    // Send existing users to the new user
    socket.emit('existing-users', existingUsers);

    // Notify others about new user
    socket.to(roomId).emit('user-joined', {
      socketId: socket.id,
      username
    });

    console.log(`${username} joined room ${roomId}`);
  });

  // WebRTC signaling: Offer
  socket.on('offer', ({ targetId, offer }) => {
    io.to(targetId).emit('offer', {
      senderId: socket.id,
      senderName: socket.username,
      offer
    });
  });

  // WebRTC signaling: Answer
  socket.on('answer', ({ targetId, answer }) => {
    io.to(targetId).emit('answer', {
      senderId: socket.id,
      answer
    });
  });

  // WebRTC signaling: ICE Candidate
  socket.on('ice-candidate', ({ targetId, candidate }) => {
    io.to(targetId).emit('ice-candidate', {
      senderId: socket.id,
      candidate
    });
  });

  // Chat message
  socket.on('chat-message', (message) => {
    if (socket.roomId) {
      io.to(socket.roomId).emit('chat-message', {
        senderId: socket.id,
        senderName: socket.username,
        message,
        timestamp: Date.now()
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    if (socket.roomId && rooms.has(socket.roomId)) {
      const room = rooms.get(socket.roomId);
      room.delete(socket.id);

      // Remove room if empty
      if (room.size === 0) {
        rooms.delete(socket.roomId);
      }

      // Notify others
      socket.to(socket.roomId).emit('user-left', {
        socketId: socket.id,
        username: socket.username
      });

      console.log(`${socket.username} left room ${socket.roomId}`);
    }
    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Signaling server running on http://localhost:${PORT}`);
});
