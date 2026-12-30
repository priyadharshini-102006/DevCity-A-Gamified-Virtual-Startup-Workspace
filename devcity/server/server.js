require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const projectRoutes = require('./routes/projects');
const dashboardRoutes = require('./routes/dashboard');
const messageRoutes = require('./routes/messages');
const financeRoutes = require('./routes/finance');
const knowledgeRoutes = require('./routes/knowledge');
const deploymentRoutes = require('./routes/deployments');
const aiRoutes = require('./routes/ai');
const companyRoutes = require('./routes/company');
const registerChatSocket = require('./sockets/chat');

const app = express();
const server = http.createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5500';

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

// ---------- Routes ----------
app.get('/api/health', (req, res) => res.json({ status: 'DevCity server is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/projects', projectRoutes); // also handles /api/projects/:id/tasks
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/deployments', deploymentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/company', companyRoutes);

// ---------- Socket.io ----------
const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, credentials: true },
});
registerChatSocket(io);

// ---------- DB + Server start ----------
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devcity';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(PORT, () => console.log(`DevCity server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.error('Make sure MongoDB is running locally, or set MONGO_URI to your Atlas connection string in .env');
  });
