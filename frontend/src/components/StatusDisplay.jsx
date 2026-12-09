function fmtDur(s) {
  if (!s) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${m}:${String(sec).padStart(2, '0')}`;
}

function fmtSize(b) {
  if (!b) return '';
  if (typeof b === 'string') return b;
  const u = ['B', 'KB', 'MB', 'GB'];
  let s = b;
  let i = 0;
  while (s >= 1024 && i < u.length - 1) { s /= 1024; i++; }
  return `${s.toFixed(1)} ${u[i]}`;
}

export function StatusDisplay({
  status, progress = 0, error, videoInfo, fileName, fileSize,
  downloadUrl, isDownloading, onCancel, onRetry,
}) {
  const phase = error
    ? 'error'
    : status === 'completed'
      ? 'done'
      : isDownloading || status === 'downloading'
        ? 'working'
        : 'ready';

  if (!videoInfo && phase === 'ready') return null;

  const saveFile = () => {
    if (!downloadUrl) return;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const pct = Math.min(progress, 100);

  return (
    <section className="panel" aria-live="polite">
      {videoInfo && (
        <div className="media">
          {videoInfo.thumbnail && (
            <img
              className="thumb"
              src={videoInfo.thumbnail}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <div className="media-body">
            <h2 className="media-title">{videoInfo.title}</h2>
            <p className="media-meta">
              {videoInfo.uploader && <span>{videoInfo.uploader}</span>}
              {videoInfo.duration ? <span>{fmtDur(videoInfo.duration)}</span> : null}
            </p>
          </div>
        </div>
      )}

      {videoInfo && phase !== 'ready' && <hr className="divider" />}

      {phase === 'working' && (
        <div>
          <div className="state-row">
            <span className="state-label">Preparing your video</span>
            {pct > 0 && <span className="state-pct">{pct.toFixed(0)}%</span>}
          </div>
          <div
            className="bar"
            role="progressbar"
            aria-label="Download progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct > 0 ? pct : undefined}
          >
            <div
              className={`bar-fill${pct > 0 ? '' : ' indeterminate'}`}
              style={pct > 0 ? { width: `${pct}%` } : undefined}
            />
          </div>
          <p className="note">The first request can take up to a minute while the server wakes up.</p>
          {status === 'downloading' && onCancel && (
            <div className="actions">
              <button className="btn btn-soft" onClick={onCancel}>Cancel</button>
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="result">
          <div className="result-info">
            <span className="result-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <div>
              <p className="result-name">{fileName || 'video.mp4'}</p>
              {fileSize ? <p className="result-size">{fmtSize(fileSize)}</p> : null}
            </div>
          </div>
          <button className="btn btn-primary" onClick={saveFile} disabled={!downloadUrl}>
            Save video
          </button>
        </div>
      )}

      {phase === 'error' && (
        <div className="alert" role="alert">
          <p className="alert-title">Couldn't get that video</p>
          <p className="alert-body">{error}</p>
          <div className="actions">
            <button className="btn btn-soft" onClick={onRetry}>Try again</button>
            <button className="btn btn-soft" onClick={onCancel}>Clear</button>
          </div>
        </div>
      )}
    </section>
  );
}

export default StatusDisplay;
