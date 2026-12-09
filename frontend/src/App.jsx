import { useDownload } from './hooks/useDownload';
import { UrlInput } from './components/UrlInput';
import { StatusDisplay } from './components/StatusDisplay';

// l = left position (%), s = size (px), t = fall time (s), d = start offset (s)
const PETALS = [
  { l: 4, s: 12, t: 17, d: -3 },  { l: 11, s: 16, t: 21, d: -12 },
  { l: 19, s: 11, t: 15, d: -7 }, { l: 27, s: 14, t: 19, d: -16 },
  { l: 35, s: 18, t: 23, d: -5 }, { l: 43, s: 12, t: 16, d: -10 },
  { l: 51, s: 15, t: 20, d: -2 }, { l: 59, s: 11, t: 18, d: -14 },
  { l: 67, s: 17, t: 22, d: -8 }, { l: 74, s: 13, t: 16, d: -18 },
  { l: 82, s: 16, t: 20, d: -4 }, { l: 89, s: 12, t: 17, d: -11 },
  { l: 95, s: 15, t: 21, d: -6 }, { l: 31, s: 10, t: 14, d: -9 },
];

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
      <div className="petals" aria-hidden="true">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="petal"
            style={{ '--l': p.l, '--s': `${p.s}px`, '--t': `${p.t}s`, '--d': `${p.d}s` }}
          />
        ))}
      </div>
      <Branch />

      <main className="shell">
        <header className="hero">
          <h1 className="title">JanviKoFuljhadi</h1>
          <p className="lede">Paste a link and save the video.</p>
        </header>

        <section className="panel">
          <UrlInput
            url={url}
            onChange={handleUrlChange}
            onSubmit={handleSubmit}
            isBusy={isLoadingInfo || isDownloading}
            disabled={isDownloading}
            canSubmit={!!canDownload}
            label={isDownloading ? 'Working…' : 'Download'}
            placeholder="youtube.com/… or instagram.com/reel/…"
          />
          <p className="hint">Works with YouTube, Shorts and Instagram Reels.</p>
        </section>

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
