const {
  handleCreateGame,
  handleJoinGame,
  handleLeaveGame,
  handleDisconnect
} = require('../controllers/roomController');

const registerRoomEvents = (socket) => {
  // Listen for game creation
  socket.on('create_game', (data) => handleCreateGame(socket, data));
  
  // Listen for joining a game
  socket.on('join_game', (data) => handleJoinGame(socket, data));
  
  // Listen for manually leaving a game
  socket.on('leave_game', () => handleLeaveGame(socket));
  
  // Listen for socket disconnection
  socket.on('disconnect', () => handleDisconnect(socket));
};

module.exports = registerRoomEvents;