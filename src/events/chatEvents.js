const { handleSendMessage } = require('../controllers/chatController');

const registerChatEvents = (socket) => {
  socket.on('send_message', (data) => handleSendMessage(socket, data));
};

module.exports = registerChatEvents;