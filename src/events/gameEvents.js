const {
  handleCreateQuestion,
  handleStartGame,
  handleGuess
} = require('../controllers/gameController');

const registerGameEvents = (socket) => {
  socket.on('create_question', (data) => handleCreateQuestion(socket, data));
  socket.on('start_game', () => handleStartGame(socket));
  socket.on('submit_guess', (data) => handleGuess(socket, data));
};

module.exports = registerGameEvents;