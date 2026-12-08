import { useMemo } from 'react';

function fmtDur(s) {
  if (!s) return 'Unknown';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}` : `${m}:${sec.toString().padStart(2, '0')}`;
}

function fmtSize(b) {
  if (!b) return 'Unknown';
  if (typeof b === 'string') return b;
  const u = ['B', 'KB', 'MB', 'GB'];
  let s = b;
  let i = 0;
  while (s >= 1024 && i < u.length - 1) {
    s /= 1024;
    i++;
  }
  return `${s.toFixed(1)} ${u[i]}`;
}

export function StatusDisplay({ status, progress, error, videoInfo, fileName, fileSize, downloadUrl, onCancel, onRetry }) {
  const cfg = useMemo(() => {
    if (error) return { l: 'Error', v: 'error' };
    switch (status) {
      case 'downloading': return { l: 'Downloading', v: 'info' };
      case 'completed': return { l: 'Completed', v: 'success' };
      case 'cancelled': return { l: 'Cancelled', v: 'warning' };
      case 'failed': return { l: 'Failed', v: 'error' };
      default: return { l: 'Ready', v: 'info' };
    }
  }, [status, error]);

  const vc = {
    success: 'bg-green-100 text-green-800',
    error: 'bg-red-100 text-red-800',
    warning: 'bg-yellow-100 text-yellow-800',
    info: 'bg-blue-100 text-blue-800',
  };

  if (!status && !error && !videoInfo) return null;

  return (
    <div className="card p-6 space-y-4 animate-fade-in">
      {videoInfo && (
        <div className="flex gap-4 p-4 bg-gray-50 rounded-lg">
          {videoInfo.thumbnail && (
            <img
              src={videoInfo.thumbnail}
              alt={videoInfo.title}
              className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
              loading="lazy"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{videoInfo.title}</h3>
            <div className="mt-1 flex flex-wrap gap-3 text-sm text-gray-500">
              {videoInfo.duration && (
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fmtDur(videoInfo.duration)}
                </span>
              )}
              {videoInfo.uploader && (
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {videoInfo.uploader}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className={`badge ${vc[cfg.v]} flex items-center gap-1.5`}>{cfg.l}</span>
        {status === 'downloading' && <span className="text-sm font-mono text-gray-600">{progress.toFixed(1)}%</span>}
      </div>
      {(status === 'downloading' || status === 'completed') && (
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${status === 'completed' ? 'bg-green-500' : 'bg-primary-600 animate-progress-pulse'}`}
            style={{ width: `${Math.min(progress, 100)}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Download progress"
          />
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <p className="font-medium">Download failed</p>
          <p className="text-sm mt-1">{error}</p>
          <div className="mt-3 flex gap-2">
            <button onClick={onRetry} className="btn-secondary text-sm">Try Again</button>
            <button onClick={onCancel} className="btn-secondary text-sm">Dismiss</button>
          </div>
        </div>
      )}
      {status === 'completed' && (
  <div className="space-y-3 pt-2 border-t border-gray-100">
    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-100 rounded-lg">
          <svg className="h-6 w-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
        </div>
        <div>
          <p className="font-medium text-gray-900">{fileName || 'video.mp4'}</p>
          <p className="text-sm text-gray-500">
            {fileSize ? fmtSize(fileSize) : 'Ready to download'}
          </p>
        </div>
      </div>

      <button
        onClick={() => {
          if (!downloadUrl) return;

          const link = document.createElement('a');
          link.href = downloadUrl;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }}
        disabled={!downloadUrl}
        className="btn-primary"
      >
        <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Download File
      </button>
    </div>
  </div>
)}
      {status === 'downloading' && onCancel && (
        <button onClick={onCancel} className="w-full btn-danger">
          <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Cancel Download
        </button>
      )}
    </div>
  );
}
export default StatusDisplay;