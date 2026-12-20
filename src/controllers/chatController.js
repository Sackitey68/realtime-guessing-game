const handleSendMessage = (socket, data) => {
  const roomId = socket.data.roomId;
  if (!roomId) return;
  
  const username = socket.data.username;
  const message = data.message;
  
  // Validate input
  if (!message || !message.trim()) return;

  // Broadcast the message to everyone in the room
  socket.io.to(roomId).emit('receive_message', {
    username,
    message: message.trim(),
    timestamp: new Date().toISOString()
  });
};

module.exports = { handleSendMessage };