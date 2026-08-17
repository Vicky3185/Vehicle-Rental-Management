const WebSocket = require('ws');

let wss = null;

const initWebSocket = (server) => {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    console.log('📡 Realtime WebSocket client connected');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        if (data.type === 'PING') {
          ws.send(JSON.stringify({ type: 'PONG', time: new Date() }));
        }
      } catch (err) {
        console.error('Socket message parse error:', err);
      }
    });

    ws.on('close', () => {
      console.log('📡 Client disconnected from WebSocket');
    });
  });

  console.log('⚡ WebSocket Server initialized successfully');
};

const broadcastNotification = (data) => {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type: 'NOTIFICATION', payload: data }));
    }
  });
};

module.exports = { initWebSocket, broadcastNotification };
