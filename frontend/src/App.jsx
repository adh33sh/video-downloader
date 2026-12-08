import { useEffect } from 'react';
import { useDownload } from './hooks/useDownload';
import { UrlInput } from './components/UrlInput';
import { StatusDisplay } from './components/StatusDisplay';

function App() {
  const {
    url, setUrl, fetchVideoInfo, startDownload, cancelDownload, reset,
    isLoadingInfo, videoInfo, isDownloading, downloadStatus, downloadProgress,
    downloadError, downloadUrl, fileName, fileSize, canDownload,
  } = useDownload();

  const handleUrlChange = (value) => {
    setUrl(value);
    clearTimeout(window._infoTimer);
    window._infoTimer = setTimeout(() => { if (value.trim()) fetchVideoInfo(value.trim()); }, 500);
  };

  const handleSubmit = (value) => { startDownload(); };
  const handleCancel = () => { isDownloading ? cancelDownload() : reset(); };
  const handleRetry = () => { if (url) startDownload(); };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <svg className="h-6 w-6 text-primary-600" fill="currentColor" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
              </div>
              <div><h1 className="text-xl font-bold text-gray-900">Video Downloader</h1><p className="text-sm text-gray-500">YouTube & Instagram</p></div>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="card"><div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Enter Video URL</h2>
            <p className="text-sm text-gray-500 mb-4">Paste a YouTube video or Instagram Reel URL below. We'll fetch the video info automatically.</p>
            <UrlInput url={url} onChange={handleUrlChange} onSubmit={handleSubmit} isLoading={isLoadingInfo || isDownloading} error={downloadError} placeholder="https://youtube.com/watch?v=... or https://instagram.com/reel/..." autoFocus />
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-gray-500"><span className="flex items-center gap-1"><svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>Supports: YouTube, YouTube Shorts, Instagram Reels</span></div>
              <button onClick={handleSubmit} disabled={!canDownload} className="btn-primary">{isLoadingInfo ? 'Fetching Info...' : isDownloading ? 'Downloading...' : 'Download'}</button>
            </div>
          </div></div>
          <StatusDisplay downloadUrl={downloadUrl} status={downloadStatus?.status} progress={downloadProgress} error={downloadError} videoInfo={videoInfo} fileName={fileName} fileSize={fileSize} onCancel={handleCancel} onRetry={handleRetry} />

        </div>
      </main>
      <footer className="bg-white border-t border-gray-200 mt-12"><div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 lg:px-8"><p className="text-center text-sm text-gray-500">Built with React, Node.js, and yt-dlp</p></div></footer>
    </div>
  );
}

export default App;















