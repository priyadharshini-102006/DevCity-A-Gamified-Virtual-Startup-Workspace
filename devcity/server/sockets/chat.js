const jwt = require('jsonwebtoken');
const Message = require('../models/Message');

module.exports = function registerChatSocket(io) {
  // Authenticate every socket connection using the same JWT used for REST calls
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('No token provided.'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded; // { id, company, role, name }
      next();
    } catch (err) {
      next(new Error('Invalid or expired token.'));
    }
  });

  io.on('connection', (socket) => {
    const companyRoom = `company:${socket.user.company}`;
    socket.join(companyRoom);

    socket.to(companyRoom).emit('presence', { name: socket.user.name, status: 'online' });

    socket.on('chat:message', async ({ channel, text }) => {
      if (!text || !text.trim()) return;
      try {
        const message = await Message.create({
          company: socket.user.company,
          sender: socket.user.name,
          channel: channel || 'general',
          text: text.trim(),
        });
        io.to(companyRoom).emit('chat:message', message);
      } catch (err) {
        socket.emit('chat:error', { message: 'Failed to send message.' });
      }
    });

    socket.on('disconnect', () => {
      socket.to(companyRoom).emit('presence', { name: socket.user.name, status: 'offline' });
    });
  });
};
