let io;

module.exports = {
  initSocket: (server) => {
    io = server;
    io.on('connection', (socket) => {
      console.log('New client connected');
      const userId = socket.handshake.query.userId;
      if (userId) {
        socket.join(userId);
      }
      socket.on('disconnect', () => {
        console.log('Client disconnected');
      });
    });
    return io;
  },
  getIO: () => {
    if (!io) throw new Error('Socket.io not initialized');
    return io;
  },
};