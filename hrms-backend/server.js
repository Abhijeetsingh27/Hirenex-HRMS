require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const http = require('http');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Store io instance for use in controllers
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// Connect DB, seed roles + first user, then start server
connectDB().then(async () => {
  try {
    const { runSeed } = require('./src/bootstrap/seed');
    const result = await runSeed();
    console.log(`[seed] Roles synced | job slugs backfilled: ${result.slugCount}`);
    if (result.created) console.log('[seed] First admin user created with all staff roles');
  } catch (err) {
    console.error('[seed] Warning:', err.message);
  }

  server.listen(PORT, () => {
    console.log(`\n🚀 Hirenex Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 API: http://localhost:${PORT}/api/health\n`);
  });
});
