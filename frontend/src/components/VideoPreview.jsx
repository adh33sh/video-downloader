/**
 * Video Preview Component
 */
export function VideoPreview({ 
  videoInfo, 
  onClose,
  className = '' 
}) {
  if (!videoInfo) return null;

  return (
    <div className={`card overflow-hidden ${className}`}>
      {videoInfo.thumbnail && (
        <div className="relative aspect-video bg-gray-100">
          <img 
            src={videoInfo.thumbnail} 
            alt={videoInfo.title} 
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {videoInfo.duration && (
            <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 text-white text-xs rounded">
              {formatDuration(videoInfo.duration)}
            </span>
          )}
        </div>
      )}
      
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{videoInfo.title}</h3>
        
        <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-4">
          {videoInfo.uploader && (
            <span className="flex items-center gap-1">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              {videoInfo.uploader}
            </span>
          )}
          {videoInfo.viewCount && (
            <span className="flex items-center gap-1">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              {formatNumber(videoInfo.viewCount)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {videoInfo.formats?.slice(0, 3).map((format, i) => (
            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
              {format.resolution || format.quality || format.ext}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatDuration(seconds) {
  if (!seconds) return 'Unknown';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatNumber(num) {
  if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
  return num.toString();
}

export default VideoPreview;