/**
 * Download routes
 */
import express from 'express';
import fs from 'fs';
import path from 'path';
import { downloaderService } from '../services/downloader.js';
import { isValidUrl, createResponse } from '../utils/helpers.js';

const router = express.Router();

/**
 * GET /api/download/info
 * Get video information without downloading
 */
router.get('/info', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url || typeof url !== 'string') {
      return res.status(400).json(createResponse(false, null, 'URL is required'));
    }

    if (!isValidUrl(url)) {
      return res.status(400).json(createResponse(false, null, 'Unsupported URL. Only YouTube and Instagram are supported.'));
    }

    const info = await downloaderService.getVideoInfo(url);
    res.json(createResponse(true, info));
  } catch (error) {
    console.error('Info error:', error);
    res.status(500).json(createResponse(false, null, error.message || 'Failed to get video info'));
  }
});

/**
 * POST /api/download
 * Start a video download
 */
router.post('/', async (req, res) => {
  try {
    const { url, format, maxHeight, audioOnly } = req.body;
    
    if (!url || typeof url !== 'string') {
      return res.status(400).json(createResponse(false, null, 'URL is required'));
    }

    if (!isValidUrl(url)) {
      return res.status(400).json(createResponse(false, null, 'Unsupported URL. Only YouTube and Instagram are supported.'));
    }

    const result = await downloaderService.downloadVideo(url, { format, maxHeight, audioOnly });
    res.json(createResponse(true, result, 'Download started'));
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json(createResponse(false, null, error.message || 'Download failed'));
  }
});

/**
 * GET /api/download/status/:jobId
 * Get download progress/status
 */
router.get('/status/:jobId', (req, res) => {
  try {
    const { jobId } = req.params;
    const status = downloaderService.getDownloadStatus(jobId);
    
    if (!status) {
      return res.status(404).json(createResponse(false, null, 'Job not found'));
    }

    const { process, ...safeStatus } = status;
    res.json(createResponse(true, safeStatus));
  } catch (error) {
    console.error('Status error:', error);
    res.status(500).json(createResponse(false, null, 'Failed to get status'));
  }
});

/**
 * GET /api/download/file/:jobId
 * Download the completed video file
 */
router.get('/file/:jobId', (req, res) => {
  try {
    const { jobId } = req.params;
    const filePath = downloaderService.getDownloadFile(jobId);
    
    if (!filePath) {
      return res.status(404).json(createResponse(false, null, 'File not found or download not complete'));
    }

    const fileName = path.basename(filePath);
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('Download file error:', err);
        if (!res.headersSent) {
          res.status(500).json(createResponse(false, null, 'Failed to download file'));
        }
      }
    });
  } catch (error) {
    console.error('File download error:', error);
    res.status(500).json(createResponse(false, null, 'Failed to download file'));
  }
});

/**
 * DELETE /api/download/:jobId
 * Cancel an active download
 */
router.delete('/:jobId', (req, res) => {
  try {
    const { jobId } = req.params;
    const cancelled = downloaderService.cancelDownload(jobId);
    
    if (!cancelled) {
      return res.status(404).json(createResponse(false, null, 'Job not found or already completed'));
    }

    res.json(createResponse(true, null, 'Download cancelled'));
  } catch (error) {
    console.error('Cancel error:', error);
    res.status(500).json(createResponse(false, null, 'Failed to cancel download'));
  }
});

/**
 * DELETE /api/download/file/:jobId
 * Remove downloaded file after user has downloaded it
 */
router.delete('/file/:jobId', (req, res) => {
  try {
    const { jobId } = req.params;
    const filePath = downloaderService.getDownloadFile(jobId);
    
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`Cleaned up file for job ${jobId}: ${filePath}`);
    }
    
    downloaderService.cleanupJob(jobId);
    res.json(createResponse(true, null, 'File cleaned up'));
  } catch (error) {
    console.error('File cleanup error:', error);
    res.status(500).json(createResponse(false, null, 'Failed to clean up file'));
  }
});

export default router;