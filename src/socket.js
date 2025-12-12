import { io } from 'socket.io-client';

let socket = null;

export const initSocket = (token) => {
  // If socket already exists and connected, return it
  if (socket && socket.connected) {
    console.log('♻️  Reusing existing socket connection');
    return socket;
  }

  // Disconnect old socket if exists
  if (socket) {
    console.log('🔌 Disconnecting old socket');
    socket.disconnect();
  }

  console.log('═══════════════════════════════════════');
  console.log('🔌 Creating NEW Socket Connection');
  console.log('   URL: http://localhost:5002');
  console.log('   Token:', token ? 'Present ✓' : 'Missing ✗');
  console.log('═══════════════════════════════════════');

  socket = io('http://localhost:5002', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
    autoConnect: true
  });

  socket.on('connect', () => {
    console.log('═══════════════════════════════════════');
    console.log('✅ SOCKET CONNECTED!');
    console.log('   Socket ID:', socket.id);
    console.log('   Connected:', socket.connected);
    console.log('   Transport:', socket.io.engine.transport.name);
    console.log('═══════════════════════════════════════');
  });

  socket.on('connect_error', (error) => {
    console.error('═══════════════════════════════════════');
    console.error('❌ CONNECTION ERROR:', error.message);
    console.error('═══════════════════════════════════════');
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Disconnected:', reason);
  });

  socket.on('receive_message', (message) => {
    console.log('📨 Message received:', message.content);
  });

  socket.on('user_online', (data) => {
    console.log('🟢 User online:', data.email);
  });

  socket.on('user_offline', (data) => {
    console.log('🔴 User offline:', data.email);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    console.log('👋 Disconnecting socket');
    socket.disconnect();
    socket = null;
  }
};