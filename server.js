require("dotenv").config();
const http = require("http");
const app = require("./src/app");
const { Server } = require("socket.io");

// Import event registers
const registerRoomEvents = require("./src/events/roomEvents");
const registerGameEvents = require("./src/events/gameEvents");
const registerChatEvents = require("./src/events/chatEvents");

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log(`A user connected: ${socket.id}`);
  socket.io = io;

  // Register both room and game events for this socket
  registerRoomEvents(socket);
  registerGameEvents(socket);
  registerChatEvents(socket);
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
