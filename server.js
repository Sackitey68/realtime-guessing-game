require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 5000;

// Create an HTTP server using Express
const server = http.createServer(app);

// Initialize Socket.io and attach to the HTTP server
const io = new Server(server, {
  cors: {
    origin: '*', 
    methods: ['GET', 'POST']
  }
});

// Make the 'io' instance available to other files if needed
app.set('io', io);

// Basic Socket.io connection listener
io.on('connection', (socket) => {
  console.log(`A user connected: ${socket.id}`);

  // Listen for disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Start the server
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});