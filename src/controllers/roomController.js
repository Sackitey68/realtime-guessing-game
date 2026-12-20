const { gameRooms } = require('../utils/gameStore');

// Helper function to broadcast player updates to everyone in the room
const broadcastPlayerUpdate = (socket, room) => {
  const playersArray = Array.from(room.players.values());
  const playerCount = playersArray.length;
  
  const payload = { 
    players: playersArray, 
    playerCount,
    gameMasterId: room.gameMasterId,
    status: room.status
  };

  // Emit to everyone in the room (including the sender)
  socket.io.to(room.roomId).emit('player_update', payload);
};

// 1. Handle Game Creation (Game Master)
const handleCreateGame = (socket, data) => {
  // We use the master's socket ID as the unique Room ID
  const roomId = socket.id; 
  const username = data.username || `Player_${socket.id.substring(0, 4)}`;
  
  // Initialize the room object
  gameRooms.set(roomId, {
    roomId,
    gameMasterId: socket.id,
    players: new Map(),
    status: 'waiting', // options: 'waiting', 'playing', 'ended'
    currentQuestion: null,
    timer: null,
    timeLeft: 60
  });

  const room = gameRooms.get(roomId);
  
  // Add the master as the first player
  room.players.set(socket.id, { id: socket.id, username, score: 0 });

  // Join the Socket.io room
  socket.join(roomId);
  socket.data.roomId = roomId;
  socket.data.username = username;

  // Notify the master
  socket.emit('game_created', { roomId, message: 'Game created successfully!' });
  
  // Broadcast the updated player list to everyone in the room
  broadcastPlayerUpdate(socket, room);
};

// 2. Handle Joining a Game (Players)
const handleJoinGame = (socket, data) => {
  const { roomId } = data;
  const room = gameRooms.get(roomId);

  // Validation: Check if room exists
  if (!room) {
    return socket.emit('error', { message: 'Game room not found.' });
  }

  // Validation: Check if game is already in progress
  if (room.status !== 'waiting') {
    return socket.emit('error', { message: 'Game is already in progress. Cannot join.' });
  }

  const username = data.username || `Player_${socket.id.substring(0, 4)}`;
  
  // Add player to the room
  room.players.set(socket.id, { id: socket.id, username, score: 0 });
  
  // Join the Socket.io room
  socket.join(roomId);
  socket.data.roomId = roomId;
  socket.data.username = username;

  socket.emit('game_joined', { roomId, message: 'Joined game successfully!' });
  
  // Broadcast the updated player list
  broadcastPlayerUpdate(socket, room);
};

// 3. Handle Leaving a Game & Disconnections
const handleLeaveGame = (socket) => {
  const roomId = socket.data.roomId;
  if (!roomId) return;

  const room = gameRooms.get(roomId);
  if (!room) return;

  // Remove player from the room's player map
  room.players.delete(socket.id);
  
  // If the room is empty, delete it entirely (Req 13)
  if (room.players.size === 0) {
    if (room.timer) clearInterval(room.timer);
    gameRooms.delete(roomId);
    console.log(`Room ${roomId} deleted because it's empty.`);
  } else {
    // If the Game Master left, reassign the role to the next player
    if (room.gameMasterId === socket.id) {
      const nextMasterId = room.players.keys().next().value;
      room.gameMasterId = nextMasterId;
      socket.io.to(roomId).emit('game_master_changed', { gameMasterId: nextMasterId });
    }
    
    // Broadcast the updated player list
    broadcastPlayerUpdate(socket, room);
  }

  // Leave the Socket.io room and clear user data
  socket.leave(roomId);
  socket.data.roomId = null;
};

const handleDisconnect = (socket) => {
  console.log(`User disconnected: ${socket.id}`);
  handleLeaveGame(socket);
};

module.exports = {
  handleCreateGame,
  handleJoinGame,
  handleLeaveGame,
  handleDisconnect
};