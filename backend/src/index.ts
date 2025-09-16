import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { db } from '@/services/database';
import { WebSocketService } from '@/services/websocket';
import { createIssueRoutes } from '@/routes/issueRoutes';
import { authRoutes } from '@/routes/authRoutes';
import { errorHandler, notFoundHandler } from '@/middleware/errorHandler';
import { traceIdMiddleware } from '@/middleware/traceId';
import { generalRateLimit } from '@/middleware/rateLimit';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const port = process.env.PORT || 3001;

// Initialize WebSocket service
const wsService = new WebSocketService(server);

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Middleware
app.use(traceIdMiddleware);
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply general rate limiting
app.use(generalRateLimit);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    traceId: req.headers['x-trace-id'],
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', createIssueRoutes(wsService));

// WebSocket endpoint info
app.get('/api/ws-info', (req, res) => {
  res.json({
    endpoint: '/ws',
    connectedUsers: wsService.getConnectedUsers().length,
    totalConnections: wsService.getConnectionCount(),
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`Received ${signal}. Starting graceful shutdown...`);
  
  server.close(async () => {
    console.log('HTTP server closed');
    
    try {
      await db.disconnect();
      console.log('Database connection closed');
      process.exit(0);
    } catch (error) {
      console.error('Error during shutdown:', error);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await db.connect();
    console.log('Connected to database');

    // Start HTTP server
    server.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
      console.log(`📡 WebSocket endpoint: ws://localhost:${port}/ws`);
      console.log(`🌐 Health check: http://localhost:${port}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
