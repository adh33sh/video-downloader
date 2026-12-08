/**
 * Configuration for the video downloader backend
 */
const config = {
  // Server configuration
  port: process.env.PORT || 3001,
  host: process.env.HOST || '0.0.0.0',
  
  // Frontend URL for CORS
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // Download configuration
  downloadDir: process.env.DOWNLOAD_DIR || './downloads',
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 500 * 1024 * 1024, // 500MB
  downloadTimeout: parseInt(process.env.DOWNLOAD_TIMEOUT) || 300000, // 5 minutes
  
  // yt-dlp configuration
  ytDlpPath: process.env.YT_DLP_PATH || 'yt-dlp',
  defaultFormat: 'best[ext=mp4]/best',
  maxHeight: parseInt(process.env.MAX_HEIGHT) || 1080,
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 50, // limit each IP to 50 requests per windowMs
  },
  
  // Cleanup configuration
  cleanup: {
    enabled: true,
    intervalMs: 60 * 60 * 1000, // 1 hour
    maxAgeMs: 24 * 60 * 60 * 1000, // 24 hours
  },
  
  // Supported domains
  supportedDomains: [
    'youtube.com',
    'youtu.be',
    'instagram.com',
    'www.instagram.com',
  ],
};

export default config;