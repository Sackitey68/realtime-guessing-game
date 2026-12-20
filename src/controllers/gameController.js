const { gameRooms } = require('../utils/gameStore');

// 1. Handle Question Creation by Game Master
const handleCreateQuestion = (socket, data) => {
  const roomId = socket.data.roomId;
  const room = gameRooms.get(roomId);

  if (!room) return socket.emit('error', { message: 'Room not found.' });
  if (room.gameMasterId !== socket.id) return socket.emit('error', { message: 'Only the Game Master can create a question.' });
  if (room.status !== 'waiting') return socket.emit('error', { message: 'Cannot create a question while the game is in progress.' });

  const { question, answer } = data;
  if (!question || !answer) return socket.emit('error', { message: 'Question and answer are required.' });

  // Store question and normalize the answer 
  room.currentQuestion = question;
  room.correctAnswer = answer.trim().toLowerCase();
  
  // Reset attempts and status for all players for the new round
  room.players.forEach(player => {
    player.attemptsLeft = 3;
    player.hasGuessedCorrectly = false;
  });

  socket.emit('question_created', { message: 'Question created. You can now start the game.' });
};

// 2. Handle Starting the Game
const handleStartGame = (socket) => {
  const roomId = socket.data.roomId;
  const room = gameRooms.get(roomId);

  if (!room) return socket.emit('error', { message: 'Room not found.' });
  if (room.gameMasterId !== socket.id) return socket.emit('error', { message: 'Only the Game Master can start the game.' });
  if (!room.currentQuestion) return socket.emit('error', { message: 'Please create a question first.' });
  
  //Must be MORE THAN TWO players (i.e., at least 3 players)
  if (room.players.size <= 2) {
    return socket.emit('error', { message: 'You need more than 2 players to start the game.' });
  }

  room.status = 'playing';
  room.timeLeft = 60;
  room.roundEnded = false;

  // Broadcast the question to all players to start the round
  socket.io.to(roomId).emit('game_started', {
    question: room.currentQuestion,
    timeLeft: room.timeLeft
  });

  // Start the 60-second countdown timer
  room.timer = setInterval(() => {
    room.timeLeft -= 1;
    
    // Broadcast time update every second (useful for frontend UI timers)
    socket.io.to(roomId).emit('timer_update', { timeLeft: room.timeLeft });

    if (room.timeLeft <= 0) {
      handleTimeExpired(socket.io, room);
    }
  }, 1000);
};

// 3. Handle Player Guess
const handleGuess = (socket, data) => {
  const roomId = socket.data.roomId;
  const room = gameRooms.get(roomId);

  if (!room || room.status !== 'playing') {
    return socket.emit('error', { message: 'Game is not currently in progress.' });
  }

  // Prevent guessing if the round has already ended
  if (room.roundEnded) {
    return socket.emit('error', { message: 'The round has already ended.' });
  }

  const player = room.players.get(socket.id);
  if (!player) return;

  if (player.hasGuessedCorrectly) {
    return socket.emit('error', { message: 'You have already guessed correctly.' });
  }

  if (player.attemptsLeft <= 0) {
    return socket.emit('error', { message: 'You have no attempts left for this round.' });
  }

  // Normalize the guess for comparison
  const guess = data.guess.trim().toLowerCase();
  player.attemptsLeft -= 1;

  if (guess === room.correctAnswer) {
    // --- CORRECT GUESS ---
    player.hasGuessedCorrectly = true;
    player.score += 10; 
    room.roundEnded = true;

    clearInterval(room.timer); // Stop the timer
    room.timer = null;

    // Broadcast winner and answer to everyone
    socket.io.to(roomId).emit('round_ended', {
      winner: player.username,
      answer: room.correctAnswer,
      reason: 'correct_guess',
      players: Array.from(room.players.values()) // Send updated scores
    });

    // Transition to the next round
    transitionToNextRound(socket.io, room);
  } else {
    // --- WRONG GUESS ---
    socket.emit('guess_result', { 
      correct: false, 
      attemptsLeft: player.attemptsLeft,
      message: player.attemptsLeft > 0 ? `Wrong guess! You have ${player.attemptsLeft} attempts left.` : 'Wrong guess! No attempts left.'
    });
    
    // Broadcast to the room so others see the attempt count drop (chat interface style)
    socket.io.to(roomId).emit('player_attempt_update', {
      playerId: socket.id,
      username: player.username,
      attemptsLeft: player.attemptsLeft
    });
  }
};

// 4. Handle Time Expiration
const handleTimeExpired = (io, room) => {
  if (room.roundEnded) return; // Prevent double execution
  room.roundEnded = true;

  clearInterval(room.timer);
  room.timer = null;

  // No winner, no points, answer displayed
  io.to(room.roomId).emit('round_ended', {
    winner: null,
    answer: room.correctAnswer,
    reason: 'time_expired',
    players: Array.from(room.players.values())
  });

  transitionToNextRound(io, room);
};

// 5. Transition to Next Round
const transitionToNextRound = (io, room) => {
  // Rotate Game Master to the next player in the list
  const playerIds = Array.from(room.players.keys());
  const currentMasterIndex = playerIds.indexOf(room.gameMasterId);
  const nextMasterIndex = (currentMasterIndex + 1) % playerIds.length;
  room.gameMasterId = playerIds[nextMasterIndex];

  // Reset room state for the next question
  room.status = 'waiting';
  room.currentQuestion = null;
  room.correctAnswer = null;

  io.to(room.roomId).emit('next_round', {
    newGameMasterId: room.gameMasterId,
    newGameMasterUsername: room.players.get(room.gameMasterId).username,
    players: Array.from(room.players.values())
  });
};

module.exports = {
  handleCreateQuestion,
  handleStartGame,
  handleGuess
};