import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';

// Database & third-party
import connectDB from './config/db';
import { configureCloudinary } from './config/cloudinary';

// Middleware
import errorHandler from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';

// Routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import conversationRoutes from './routes/conversation.routes';
import messageRoutes from './routes/message.routes';
import groupRoutes from './routes/group.routes';
import uploadRoutes from './routes/upload.routes';

// Socket.io
import { initializeSocket } from './socket/socketHandler';

// =============================================
// App Initialization
// =============================================
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = initializeSocket(server);

// =============================================
// Global Middleware
// =============================================
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(compression());
app.use(hpp());
app.use('/api', apiLimiter);

// =============================================
// Health Check
// =============================================
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'ChatterBox API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// =============================================
// API Routes
// =============================================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/upload', uploadRoutes);

// =============================================
// 404 + Error Handler
// =============================================
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});
app.use(errorHandler);

// =============================================
// Server Start
// =============================================
const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectDB();
    configureCloudinary();

    if (process.env.NODE_ENV !== 'test') {
      server.listen(PORT, () => {
        console.info(`🚀 Server running on port ${PORT}`);
        console.info(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.info(`🔗 Health check: http://localhost:${PORT}/api/health`);
      });
    }
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export { app, server, io };
