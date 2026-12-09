/**
 * Custom hook for managing video downloads
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../utils/api';

export function useDownload() {
  const [state, setState] = useState({
    url: '',
    urlError: '',
    videoInfo: null,
    isLoadingInfo: false,
    infoError: '',
    jobId: null,
    downloadStatus: null,
    isDownloading: false,
    downloadError: '',
    downloadProgress: 0,
    downloadUrl: null,
    fileName: null,
    fileSize: null,
  });

  const pollingIntervalRef = useRef(null);

  const validateUrl = useCallback((url) => {
    try {
      const parsed = new URL(url);
      const supportedDomains = ['instagram.com'];
      return supportedDomains.some(domain =>
        parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
      );
    } catch {
      return false;
    }
  }, []);

  const fetchVideoInfo = useCallback(async (url) => {
    if (!validateUrl(url)) {
      setState(prev => ({ ...prev, infoError: 'Unsupported link. Only Instagram Reels are supported.' }));
      return;
    }

    setState(prev => ({ ...prev, isLoadingInfo: true, infoError: '', videoInfo: null }));

    try {
      const data = await api.getVideoInfo(url);
      if (data.success) {
        setState(prev => ({ ...prev, videoInfo: data.data, isLoadingInfo: false }));
      } else {
        setState(prev => ({ ...prev, infoError: data.message, isLoadingInfo: false }));
      }
    } catch (error) {
      setState(prev => ({ ...prev, infoError: error.message || 'Failed to fetch video info', isLoadingInfo: false }));
    }
  }, [validateUrl]);

  const startDownload = useCallback(async (options = {}) => {
    const { url } = state;

    if (!url || !validateUrl(url)) {
      setState(prev => ({ ...prev, downloadError: 'Please enter a valid Instagram Reel link' }));
      return;
    }

    if (state.isDownloading) return;

    setState(prev => ({
      ...prev, isDownloading: true, downloadError: '', downloadProgress: 0,
      jobId: null, downloadStatus: null, downloadUrl: null, fileName: null, fileSize: null,
    }));

    try {
      const data = await api.startDownload({ url, ...options });
      if (data.success) {
        setState(prev => ({
          ...prev, jobId: data.data.jobId, fileName: data.data.fileName,
          fileSize: data.data.fileSize, downloadUrl: api.getDownloadUrl(data.data.jobId),
        }));
        pollStatus(data.data.jobId);
      } else {
        setState(prev => ({ ...prev, isDownloading: false, downloadError: data.message }));
      }
    } catch (error) {
      setState(prev => ({ ...prev, isDownloading: false, downloadError: error.message || 'Download failed' }));
    }
  }, [state.url, validateUrl]);

  const pollStatus = useCallback((jobId) => {
    if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);

    const poll = async () => {
      try {
        const data = await api.getStatus(jobId);
        if (data.success) {
          const status = data.data;
          setState(prev => ({ ...prev, downloadStatus: status, downloadProgress: status.progress || 0 }));

          if (status.status === 'completed') {
            clearInterval(pollingIntervalRef.current);
            setState(prev => ({ ...prev, isDownloading: false, downloadProgress: 100 }));
          } else if (status.status === 'failed') {
            clearInterval(pollingIntervalRef.current);
            setState(prev => ({ ...prev, isDownloading: false, downloadError: status.error || 'Download failed' }));
          } else if (status.status === 'cancelled') {
            clearInterval(pollingIntervalRef.current);
            setState(prev => ({ ...prev, isDownloading: false, downloadError: 'Download cancelled' }));
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    poll();
    pollingIntervalRef.current = setInterval(poll, 2000);
  }, []);

  const cancelDownload = useCallback(async () => {
    const { jobId } = state;
    if (!jobId) return;

    try {
      await api.cancelDownload(jobId);
      clearInterval(pollingIntervalRef.current);
      setState(prev => ({ ...prev, isDownloading: false, downloadError: 'Download cancelled', jobId: null, downloadStatus: null }));
    } catch (error) {
      setState(prev => ({ ...prev, downloadError: error.message || 'Failed to cancel download' }));
    }
  }, [state.jobId]);

  const reset = useCallback(() => {
    clearInterval(pollingIntervalRef.current);
    setState({
      url: '', urlError: '', videoInfo: null, isLoadingInfo: false, infoError: '',
      jobId: null, downloadStatus: null, isDownloading: false, downloadError: '',
      downloadProgress: 0, downloadUrl: null, fileName: null, fileSize: null,
    });
  }, []);

  const setUrl = useCallback((url) => {
    setState(prev => ({ ...prev, url, urlError: url && !validateUrl(url) ? 'Invalid URL format' : '' }));
  }, [validateUrl]);

  useEffect(() => {
    return () => clearInterval(pollingIntervalRef.current);
  }, []);

  return {
    ...state,
    setUrl,
    fetchVideoInfo,
    startDownload,
    cancelDownload,
    reset,
    isValidUrl: state.url && validateUrl(state.url),
    canDownload: state.url && validateUrl(state.url) && !state.isDownloading && !state.isLoadingInfo,
  };
}

export default useDownload;/**
 * Custom hook for managing video downloads
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../utils/api';

export function useDownload() {
  const [state, setState] = useState({
    url: '',
    urlError: '',
    videoInfo: null,
    isLoadingInfo: false,
    infoError: '',
    jobId: null,
    downloadStatus: null,
    isDownloading: false,
    downloadError: '',
    downloadProgress: 0,
    downloadUrl: null,
    fileName: null,
    fileSize: null,
  });

  const pollingIntervalRef = useRef(null);

  const validateUrl = useCallback((url) => {
    try {
      const parsed = new URL(url);
      const supportedDomains = ['instagram.com'];
      return supportedDomains.some(domain =>
        parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
      );
    } catch {
      return false;
    }
  }, []);

  const fetchVideoInfo = useCallback(async (url) => {
    if (!validateUrl(url)) {
      setState(prev => ({ ...prev, infoError: 'Unsupported link. Only Instagram Reels are supported.' }));
      return;
    }

    setState(prev => ({ ...prev, isLoadingInfo: true, infoError: '', videoInfo: null }));

    try {
      const data = await api.getVideoInfo(url);
      if (data.success) {
        setState(prev => ({ ...prev, videoInfo: data.data, isLoadingInfo: false }));
      } else {
        setState(prev => ({ ...prev, infoError: data.message, isLoadingInfo: false }));
      }
    } catch (error) {
      setState(prev => ({ ...prev, infoError: error.message || 'Failed to fetch video info', isLoadingInfo: false }));
    }
  }, [validateUrl]);

  const startDownload = useCallback(async (options = {}) => {
    const { url } = state;

    if (!url || !validateUrl(url)) {
      setState(prev => ({ ...prev, downloadError: 'Please enter a valid Instagram Reel link' }));
      return;
    }

    if (state.isDownloading) return;

    setState(prev => ({
      ...prev, isDownloading: true, downloadError: '', downloadProgress: 0,
      jobId: null, downloadStatus: null, downloadUrl: null, fileName: null, fileSize: null,
    }));

    try {
      const data = await api.startDownload({ url, ...options });
      if (data.success) {
        setState(prev => ({
          ...prev, jobId: data.data.jobId, fileName: data.data.fileName,
          fileSize: data.data.fileSize, downloadUrl: api.getDownloadUrl(data.data.jobId),
        }));
        pollStatus(data.data.jobId);
      } else {
        setState(prev => ({ ...prev, isDownloading: false, downloadError: data.message }));
      }
    } catch (error) {
      setState(prev => ({ ...prev, isDownloading: false, downloadError: error.message || 'Download failed' }));
    }
  }, [state.url, validateUrl]);

  const pollStatus = useCallback((jobId) => {
    if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);

    const poll = async () => {
      try {
        const data = await api.getStatus(jobId);
        if (data.success) {
          const status = data.data;
          setState(prev => ({ ...prev, downloadStatus: status, downloadProgress: status.progress || 0 }));

          if (status.status === 'completed') {
            clearInterval(pollingIntervalRef.current);
            setState(prev => ({ ...prev, isDownloading: false, downloadProgress: 100 }));
          } else if (status.status === 'failed') {
            clearInterval(pollingIntervalRef.current);
            setState(prev => ({ ...prev, isDownloading: false, downloadError: status.error || 'Download failed' }));
          } else if (status.status === 'cancelled') {
            clearInterval(pollingIntervalRef.current);
            setState(prev => ({ ...prev, isDownloading: false, downloadError: 'Download cancelled' }));
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    poll();
    pollingIntervalRef.current = setInterval(poll, 2000);
  }, []);

  const cancelDownload = useCallback(async () => {
    const { jobId } = state;
    if (!jobId) return;

    try {
      await api.cancelDownload(jobId);
      clearInterval(pollingIntervalRef.current);
      setState(prev => ({ ...prev, isDownloading: false, downloadError: 'Download cancelled', jobId: null, downloadStatus: null }));
    } catch (error) {
      setState(prev => ({ ...prev, downloadError: error.message || 'Failed to cancel download' }));
    }
  }, [state.jobId]);

  const reset = useCallback(() => {
    clearInterval(pollingIntervalRef.current);
    setState({
      url: '', urlError: '', videoInfo: null, isLoadingInfo: false, infoError: '',
      jobId: null, downloadStatus: null, isDownloading: false, downloadError: '',
      downloadProgress: 0, downloadUrl: null, fileName: null, fileSize: null,
    });
  }, []);

  const setUrl = useCallback((url) => {
    setState(prev => ({ ...prev, url, urlError: url && !validateUrl(url) ? 'Invalid URL format' : '' }));
  }, [validateUrl]);

  useEffect(() => {
    return () => clearInterval(pollingIntervalRef.current);
  }, []);

  return {
    ...state,
    setUrl,
    fetchVideoInfo,
    startDownload,
    cancelDownload,
    reset,
    isValidUrl: state.url && validateUrl(state.url),
    canDownload: state.url && validateUrl(state.url) && !state.isDownloading && !state.isLoadingInfo,
  };
}

export default useDownload;
