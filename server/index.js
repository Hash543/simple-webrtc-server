const express = require('express');
const http = require('http');
const https = require('https');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

let server;

if (isProduction) {
  // Production: HTTP (nginx handles SSL)
  server = http.createServer(app);
  console.log('Running in production mode (HTTP)');
} else {
  // Development: HTTPS with self-signed cert
  const forge = require('node-forge');
  const certsDir = path.join(__dirname, '..', 'certs');
  const keyPath = path.join(certsDir, 'key.pem');
  const certPath = path.join(certsDir, 'cert.pem');

  function generateCertificate() {
    console.log('Generating self-signed SSL certificates...');
    const keys = forge.pki.rsa.generateKeyPair(2048);
    const cert = forge.pki.createCertificate();
    cert.publicKey = keys.publicKey;
    cert.serialNumber = '01';
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);

    const attrs = [
      { name: 'commonName', value: 'localhost' },
      { name: 'organizationName', value: 'WebRTC Dev' },
      { name: 'countryName', value: 'TW' }
    ];
    cert.setSubject(attrs);
    cert.setIssuer(attrs);
    cert.setExtensions([
      { name: 'basicConstraints', cA: false },
      { name: 'keyUsage', keyCertSign: false, digitalSignature: true, keyEncipherment: true },
      { name: 'extKeyUsage', serverAuth: true },
      { name: 'subjectAltName', altNames: [
        { type: 2, value: 'localhost' },
        { type: 7, ip: '127.0.0.1' },
        { type: 7, ip: '0.0.0.0' }
      ]}
    ]);
    cert.sign(keys.privateKey, forge.md.sha256.create());
    return {
      key: forge.pki.privateKeyToPem(keys.privateKey),
      cert: forge.pki.certificateToPem(cert)
    };
  }

  let sslOptions;
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    console.log('Loading existing SSL certificates...');
    sslOptions = {
      key: fs.readFileSync(keyPath, 'utf8'),
      cert: fs.readFileSync(certPath, 'utf8')
    };
  } else {
    const { key, cert } = generateCertificate();
    if (!fs.existsSync(certsDir)) {
      fs.mkdirSync(certsDir, { recursive: true });
    }
    fs.writeFileSync(keyPath, key);
    fs.writeFileSync(certPath, cert);
    console.log('SSL certificates saved to certs/');
    sslOptions = { key, cert };
  }

  server = https.createServer(sslOptions, app);
  console.log('Running in development mode (HTTPS)');
}

// CORS configuration
const corsOrigin = isProduction
  ? ['https://webrtc.megabit.tw']
  : '*';

const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST']
  }
});

// Store room information
const rooms = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('join-room', ({ roomId, username }) => {
    socket.join(roomId);
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }
    const room = rooms.get(roomId);
    room.set(socket.id, { username, socketId: socket.id });
    socket.roomId = roomId;
    socket.username = username;

    const existingUsers = Array.from(room.entries())
      .filter(([id]) => id !== socket.id)
      .map(([id, user]) => ({ socketId: id, username: user.username }));

    socket.emit('existing-users', existingUsers);
    socket.to(roomId).emit('user-joined', { socketId: socket.id, username });
    console.log(`${username} joined room ${roomId}`);
  });

  socket.on('offer', ({ targetId, offer }) => {
    io.to(targetId).emit('offer', {
      senderId: socket.id,
      senderName: socket.username,
      offer
    });
  });

  socket.on('answer', ({ targetId, answer }) => {
    io.to(targetId).emit('answer', {
      senderId: socket.id,
      answer
    });
  });

  socket.on('ice-candidate', ({ targetId, candidate }) => {
    io.to(targetId).emit('ice-candidate', {
      senderId: socket.id,
      candidate
    });
  });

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

  socket.on('disconnect', () => {
    if (socket.roomId && rooms.has(socket.roomId)) {
      const room = rooms.get(socket.roomId);
      room.delete(socket.id);
      if (room.size === 0) {
        rooms.delete(socket.roomId);
      }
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
const HOST = '0.0.0.0';
const protocol = isProduction ? 'http' : 'https';
server.listen(PORT, HOST, () => {
  console.log(`Signaling server running on ${protocol}://${HOST}:${PORT}`);
});
