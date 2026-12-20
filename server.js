require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { Server } = require('socket.io');
const registerRoomEvents = require('./src/events/roomEvents'); 

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log(`A user connected: ${socket.id}`);
  
// Attach 'io' to the socket instance so controllers can use it to broadcast
socket.io = io; 
  
// Register all room-related events for this socket
registerRoomEvents(socket);
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});