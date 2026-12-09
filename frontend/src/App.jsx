import { useDownload } from './hooks/useDownload';
import { UrlInput } from './components/UrlInput';
import { StatusDisplay } from './components/StatusDisplay';
import { Petals } from './components/Petals';
import { PhotoPanel } from './components/PhotoPanel';

// Blossom positions along the branch: x, y, size, rotation
const BLOSSOMS = [
  [392, 34, 40, 10], [338, 60, 34, 40], [286, 52, 38, 75],
  [236, 84, 32, 20], [182, 112, 36, 60], [120, 128, 30, 5],
  [64, 146, 34, 48], [310, 22, 24, 30], [150, 90, 22, 80],
];

function Branch() {
  return (
    <svg className="branch" viewBox="0 0 440 200" aria-hidden="true">
      <defs>
        <symbol id="blossom" viewBox="-20 -20 40 40">
          <g fill="#fbd3de" stroke="#ee8faa" strokeWidth="0.8">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cy="-9" rx="7" ry="10" transform={`rotate(${r})`} />
            ))}
          </g>
          <circle r="3.4" fill="#c9456f" />
          <g stroke="#a8345a" strokeWidth="0.8" strokeLinecap="round">
            <path d="M0 0 L0 -6" /><path d="M0 0 L5.5 -2.5" /><path d="M0 0 L-5.5 -2.5" />
          </g>
        </symbol>
      </defs>
      <g fill="none" stroke="#7a5a4e" strokeLinecap="round">
        <path d="M450 14 C 380 34, 330 40, 270 66 S 150 120, 40 150" strokeWidth="5" />
        <path d="M338 50 C 330 70, 320 78, 306 92" strokeWidth="2.5" />
        <path d="M236 82 C 224 62, 218 52, 206 40" strokeWidth="2.5" />
        <path d="M150 112 C 148 128, 138 140, 124 150" strokeWidth="2.5" />
      </g>
      {BLOSSOMS.map(([x, y, s, r], i) => (
        <use
          key={i}
          href="#blossom"
          x={x - s / 2}
          y={y - s / 2}
          width={s}
          height={s}
          transform={`rotate(${r} ${x} ${y})`}
        />
      ))}
    </svg>
  );
}

function App() {
  const {
    url, setUrl, fetchVideoInfo, startDownload, cancelDownload, reset,
    isLoadingInfo, videoInfo, isDownloading, downloadStatus, downloadProgress,
    downloadError, infoError, downloadUrl, fileName, fileSize, canDownload,
  } = useDownload();

  const error = downloadError || infoError;

  const handleUrlChange = (value) => {
    setUrl(value);
    clearTimeout(window._infoTimer);
    window._infoTimer = setTimeout(() => {
      if (value.trim()) fetchVideoInfo(value.trim());
    }, 500);
  };

  const handleSubmit = () => { startDownload(); };
  const handleCancel = () => { isDownloading ? cancelDownload() : reset(); };
  const handleRetry = () => {
    if (downloadError) startDownload();
    else if (url) fetchVideoInfo(url.trim());
  };

  return (
    <div className="page">
      <Petals />
      <Branch />

      <main className="shell">
        <header className="hero">
          <h1 className="title">JanviKoFuljhadi</h1>
          <p className="lede">Paste an Instagram Reel link and save the video.</p>
        </header>

        <PhotoPanel>
          <UrlInput
            url={url}
            onChange={handleUrlChange}
            onSubmit={handleSubmit}
            isBusy={isLoadingInfo || isDownloading}
            disabled={isDownloading}
            canSubmit={!!canDownload}
            label={isDownloading ? 'Working…' : 'Download'}
            placeholder="instagram.com/reel/…"
          />
          <p className="hint">Public Instagram Reels only.</p>
        </PhotoPanel>

        <StatusDisplay
          status={downloadStatus?.status}
          progress={downloadProgress}
          error={error}
          videoInfo={videoInfo}
          fileName={fileName}
          fileSize={fileSize}
          downloadUrl={downloadUrl}
          isDownloading={isDownloading}
          onCancel={handleCancel}
          onRetry={handleRetry}
        />
      </main>
    </div>
  );
}

export default App;
