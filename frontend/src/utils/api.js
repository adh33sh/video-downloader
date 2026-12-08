/**
 * API client for video downloader backend
 */
const API_BASE = `${(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')}/api`;


class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
const config = {
  ...options,
  headers: {
    'Content-Type': 'application/json',
    ...options.headers,
  },
};

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || `Request failed with status ${response.status}`,
      response.status,
      data
    );
  }

  return data;
}

export const api = {
  /**
   * Get video information
   * @param {string} url - Video URL
   * @returns {Promise<object>} Video info
   */
  getVideoInfo: (url) => request(`/download/info?url=${encodeURIComponent(url)}`),

  /**
   * Start a video download
   * @param {object} params - Download parameters
   * @returns {Promise<object>} Download result with jobId
   */
  startDownload: (params) => request('/download', {
    method: 'POST',
    body: params,
  }),

  /**
   * Get download status
   * @param {string} jobId - Job ID
   * @returns {Promise<object>} Download status
   */
  getStatus: (jobId) => request(`/download/status/${jobId}`),

  /**
   * Cancel a download
   * @param {string} jobId - Job ID
   * @returns {Promise<object>} Cancel result
   */
  cancelDownload: (jobId) => request(`/download/${jobId}`, {
    method: 'DELETE',
  }),

  /**
   * Get download file URL
   * @param {string} jobId - Job ID
   * @returns {string} Download URL
   */
  getDownloadUrl: (jobId) => `${API_BASE}/download/file/${jobId}`,
};

export { ApiError };
export default api;
