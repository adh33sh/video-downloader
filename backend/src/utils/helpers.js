/**
 * Utility functions for the video downloader
 */
import { URL } from 'url';
import config from '../config/index.js';

/**
 * Validates if a URL is from a supported domain
 * @param {string} urlString - The URL to validate
 * @returns {boolean} - True if valid and supported
 */
export function isValidUrl(urlString) {
  try {
    const url = new URL(urlString);
    return config.supportedDomains.some(domain => 
      url.hostname === domain || url.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

/**
 * Extracts the video ID from various URL formats
 * @param {string} urlString - The URL to extract ID from
 * @returns {string|null} - The video ID or null
 */
export function extractVideoId(urlString) {
  try {
    const url = new URL(urlString);
    
    // YouTube
    if (url.hostname.includes('youtube.com')) {
      return url.searchParams.get('v');
    }
    if (url.hostname === 'youtu.be') {
      return url.pathname.slice(1);
    }
    
    // Instagram
    if (url.hostname.includes('instagram.com')) {
      const match = url.pathname.match(/\/(reel|p|tv)\/([^/?]+)/);
      return match ? match[2] : null;
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * Sanitizes a filename for safe filesystem usage
 * @param {string} filename - The filename to sanitize
 * @returns {string} - Sanitized filename
 */
export function sanitizeFilename(filename) {
  return filename
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, '_')
    .substring(0, 200);
}

/**
 * Formats bytes to human readable string
 * @param {number} bytes - Number of bytes
 * @returns {string} - Formatted string
 */
export function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Generates a unique job ID
 * @returns {string} - Unique job ID
 */
export function generateJobId() {
  return crypto.randomUUID();
}

/**
 * Validates yt-dlp format string
 * @param {string} format - Format string
 * @returns {boolean} - True if valid
 */
export function isValidFormat(format) {
  // Basic validation - allow common format selectors
  const validPatterns = [
    /^best/,
    /^worst/,
    /^\d+$/,
    /^bestvideo/,
    /^bestaudio/,
    /^[a-z0-9+\-]+$/i,
  ];
  return validPatterns.some(pattern => pattern.test(format));
}

/**
 * Delays execution for specified milliseconds
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Creates a standardized API response
 * @param {boolean} success - Whether the request was successful
 * @param {any} data - Response data
 * @param {string} message - Optional message
 * @returns {object} - Standardized response object
 */
export function createResponse(success, data = null, message = '') {
  return {
    success,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}