/**
 * Video Downloader Backend - Main Entry Point
 */
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import config from './config/index.js';
import downloadRoutes from './routes/download.js';
import { downloaderService } from './services/downloader.js';
import { createResponse } from './utils/helpers.js';

const app = express();

// Trust Render's proxy so rate limiting sees each visitor's real IP
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS configuration
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Compression and parsing
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: createResponse(false, null, 'Too many requests, please try again later'),
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json(createResponse(true, { 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }));
});

// API routes
app.use('/api/download', downloadRoutes);

// Serve static files from download directory (for direct access)
app.use('/downloads', express.static(config.downloadDir));

// 404 handler
app.use((req, res) => {
  res.status(404).json(createResponse(false, null, 'Endpoint not found'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json(createResponse(false, null, 'Internal server error'));
});

// Start server
const server = app.listen(config.port, config.host, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║     Video Downloader Backend Running        ║
╠═══════════════════════════════════════════════╣
║  Server: http://${config.host}:${config.port}           ║
║  Health: http://${config.host}:${config.port}/health       ║
║  API:    http://${config.host}:${config.port}/api/download   ║
╚═══════════════════════════════════════════════╝
  `);
});

// Cleanup interval
if (config.cleanup.enabled) {
  setInterval(() => {
    downloaderService.cleanupOldDownloads();
  }, config.cleanup.intervalMs);
  console.log(`Cleanup enabled: every ${config.cleanup.intervalMs / 1000 / 60} minutes`);
}

// Graceful shutdown
const shutdown = (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  
  // Cancel all active downloads
  for (const [jobId] of downloaderService.activeDownloads.entries()) {
    downloaderService.cancelDownload(jobId);
  }
  
  server.close(() => {
    console.log('Server closed. Goodbye!');
    process.exit(0);
  });
  
  // Force exit after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  shutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

export default app;
