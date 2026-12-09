/**
 * Video downloader service using yt-dlp
 */
import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import config from '../config/index.js';
import { generateJobId, formatBytes } from '../utils/helpers.js';

class DownloaderService {
  constructor() {
    this.activeDownloads = new Map();
    this.downloadDir = config.downloadDir;
    if (!fs.existsSync(this.downloadDir)) {
      fs.mkdirSync(this.downloadDir, { recursive: true });
    }
  }

  async getVideoInfo(url) {
    return new Promise((resolve, reject) => {
      const args = [
        '--dump-json', '--no-download', '--no-warnings', '--js-runtimes', 'node',
        '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        '--referer', 'https://www.youtube.com/',
        '--add-header', 'Accept-Language:en-US,en;q=0.9',
        url
      ];
      const child = spawn(config.ytDlpPath, args, { timeout: 30000 });
      let stdout = '', stderr = '';
      child.stdout.on('data', (data) => { stdout += data.toString(); });
      child.stderr.on('data', (data) => { stderr += data.toString(); });
      child.on('close', (code) => {
        if (code !== 0) { reject(new Error('yt-dlp failed: ' + stderr)); return; }
        try { const info = JSON.parse(stdout.trim()); resolve(this.formatVideoInfo(info)); }
        catch (err) { reject(new Error('Failed to parse video info')); }
      });
      child.on('error', (err) => { reject(new Error('Failed to spawn yt-dlp: ' + err.message)); });
    });
  }

  formatVideoInfo(info) {
    const formats = (info.formats || [])
      .filter(f => f.vcodec !== 'none' && f.acodec !== 'none')
      .map(f => ({
        formatId: f.format_id, ext: f.ext, resolution: f.resolution,
        filesize: f.filesize ? formatBytes(f.filesize) : 'Unknown',
        fps: f.fps, vcodec: f.vcodec, acodec: f.acodec, quality: f.format_note,
      }))
      .sort((a, b) => {
        const getHeight = (res) => { const match = res?.match(/(\d+)x?/); return match ? parseInt(match[1]) : 0; };
        return getHeight(b.resolution) - getHeight(a.resolution);
      });
    return {
      id: info.id, title: info.title, description: info.description?.substring(0, 500),
      duration: info.duration, uploader: info.uploader, uploadDate: info.upload_date,
      viewCount: info.view_count, likeCount: info.like_count, thumbnail: info.thumbnail,
      formats, defaultFormat: config.defaultFormat,
    };
  }

  async downloadVideo(url, options = {}) {
    const jobId = generateJobId();
    const { format = config.defaultFormat, maxHeight = config.maxHeight, audioOnly = false } = options;
    const outputTemplate = path.join(this.downloadDir, jobId + '.%(ext)s');
    const args = [
      '-f', this.buildFormatString(format, maxHeight, audioOnly),
      '-S', 'vcodec:h264,res,acodec:m4a',
      '-o', outputTemplate,
      '--no-warnings',
      '--merge-output-format', 'mp4',
      '--postprocessor-args', 'ffmpeg:-movflags +faststart',
      '--js-runtimes', 'node',
      '--newline',
      '--progress-template', 'download:%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s',
      '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      '--referer', 'https://www.youtube.com/',
      '--add-header', 'Accept-Language:en-US,en;q=0.9',
      '--extractor-retries', '3',
      '--fragment-retries', '3',
      '--retry-sleep', '5',
      url
    ];
    return new Promise((resolve, reject) => {
      const child = spawn(config.ytDlpPath, args, { timeout: config.downloadTimeout });
      const downloadInfo = { jobId, url, status: 'downloading', progress: 0, speed: '', eta: '', startTime: Date.now(), process: child };
      this.activeDownloads.set(jobId, downloadInfo);
      let stderr = '';
      child.stdout.on('data', (data) => this.parseProgress(data.toString(), jobId));
      child.stderr.on('data', (data) => { stderr += data.toString(); });
      child.on('close', async (code) => {
        const info = this.activeDownloads.get(jobId);
        if (code !== 0) { info.status = 'failed'; info.error = stderr || 'Download failed'; this.activeDownloads.delete(jobId); reject(new Error(info.error)); return; }
        const files = fs.readdirSync(this.downloadDir).filter(f => f.startsWith(jobId)).map(f => path.join(this.downloadDir, f));
        if (files.length === 0) { info.status = 'failed'; info.error = 'File not found after download'; this.activeDownloads.delete(jobId); reject(new Error('Downloaded file not found')); return; }
        const filePath = await this.ensureCompatible(files[0]); const stats = fs.statSync(filePath);
        info.status = 'completed'; info.filePath = filePath; info.fileName = path.basename(filePath); info.fileSize = stats.size; info.completedAt = Date.now();
        resolve({ jobId, fileName: info.fileName, filePath: info.filePath, fileSize: info.fileSize, downloadUrl: '/api/download/file/' + jobId });
        setTimeout(() => this.cleanupJob(jobId), 10 * 60 * 1000);
      });
      child.on('error', (err) => { const info = this.activeDownloads.get(jobId); info.status = 'failed'; info.error = err.message; this.activeDownloads.delete(jobId); reject(new Error('Download process error: ' + err.message)); });
    });
  }

  async ensureCompatible(filePath) {
    try {
      const probe = spawnSync('ffprobe', [
        '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=codec_name,pix_fmt',
        '-of', 'csv=p=0', filePath
      ], { encoding: 'utf8' });
      const [codec, pixFmt] = (probe.stdout || '').trim().split(',');
      console.log('Video codec:', codec, pixFmt);
      if (codec === 'h264' && pixFmt === 'yuv420p') return filePath;

      console.log('Converting to H.264 for iPhone compatibility...');
      const out = filePath.replace(/\.[^.]+$/, '') + '.ios.mp4';
      await new Promise((resolve, reject) => {
        const ff = spawn('ffmpeg', [
          '-y', '-i', filePath,
          '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '26',
          '-pix_fmt', 'yuv420p', '-c:a', 'aac',
          '-movflags', '+faststart', out
        ]);
        ff.on('close', (c) => (c === 0 ? resolve() : reject(new Error('ffmpeg exit ' + c))));
        ff.on('error', reject);
      });
      fs.unlinkSync(filePath);
      console.log('Conversion finished');
      return out;
    } catch (err) {
      console.error('Compatibility step skipped:', err.message);
      return filePath;
    }
  }

  buildFormatString(format, maxHeight, audioOnly) {
    if (audioOnly) return 'bestaudio[ext=m4a]/bestaudio/best';
    if (format.includes('best')) {
      const h = '[height<=' + maxHeight + ']';
      return 'bv*' + h + '+ba/b' + h + '/bv*+ba/b';
    }
    return format;
  }

  parseProgress(output, jobId) {
    const info = this.activeDownloads.get(jobId); if (!info) return;
    for (const line of output.split('\n')) { if (line.startsWith('download:')) { const parts = line.split('|'); if (parts.length >= 3) { info.progress = parseFloat(parts[0].replace('download:', '').replace('%', '').trim()) || 0; info.speed = parts[1]?.trim() || ''; info.eta = parts[2]?.trim() || ''; } } }
  }

  getDownloadStatus(jobId) { return this.activeDownloads.get(jobId) || null; }

  getDownloadFile(jobId) {
    const info = this.activeDownloads.get(jobId);
    if (info?.status === 'completed' && info.filePath) return info.filePath;
    try { const files = fs.readdirSync(this.downloadDir).filter(f => f.startsWith(jobId)); if (files.length > 0) return path.join(this.downloadDir, files[0]); } catch {}
    return null;
  }

  cancelDownload(jobId) { const info = this.activeDownloads.get(jobId); if (info?.process) { info.process.kill('SIGTERM'); info.status = 'cancelled'; return true; } return false; }

  cleanupJob(jobId) { const info = this.activeDownloads.get(jobId); if (info?.filePath && fs.existsSync(info.filePath)) { try { fs.unlinkSync(info.filePath); } catch (err) { console.error('Cleanup failed for ' + jobId + ': ' + err); } } this.activeDownloads.delete(jobId); }

  cleanupOldDownloads() { const now = Date.now(); for (const [jobId, info] of this.activeDownloads.entries()) { if (info.status === 'completed' && now - (info.completedAt || 0) > config.cleanup.maxAgeMs) { this.cleanupJob(jobId); } else if (info.status === 'failed' && now - info.startTime > config.cleanup.maxAgeMs) { this.activeDownloads.delete(jobId); } } try { for (const file of fs.readdirSync(this.downloadDir)) { const filePath = path.join(this.downloadDir, file); if (now - fs.statSync(filePath).mtimeMs > config.cleanup.maxAgeMs) { fs.unlinkSync(filePath); } } } catch (err) { console.error('Cleanup error:', err); } }
}

export const downloaderService = new DownloaderService();
export default DownloaderService;
