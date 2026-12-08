# Video Downloader

A responsive web application to download YouTube videos and Instagram Reels.

## Features

- **YouTube Support**: Videos, Shorts, Playlists
- **Instagram Support**: Reels, Posts, IGTV (public only)
- **Multiple Qualities**: Up to 1080p with best audio
- **Real-time Progress**: Live download progress with speed/ETA
- **Responsive Design**: Works on mobile, tablet, desktop
- **Docker Ready**: Easy deployment with docker-compose

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express + yt-dlp
- **Containerization**: Docker + Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (for containerized deployment)
- yt-dlp (auto-installed in Docker)

### Development

```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install

# Start backend (terminal 1)
cd backend && npm run dev

# Start frontend (terminal 2)
cd frontend && npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:3001

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/download/info?url=` | Get video metadata |
| POST | `/api/download` | Start download |
| GET | `/api/download/status/:jobId` | Get download progress |
| GET | `/api/download/file/:jobId` | Download completed file |
| DELETE | `/api/download/:jobId` | Cancel download |

## Project Structure

```
video-downloader/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express server
│   │   ├── routes/download.js # Download API routes
│   │   ├── services/downloader.js # yt-dlp wrapper
│   │   ├── utils/helpers.js   # Utility functions
│   │   └── config/index.js    # Configuration
│   ├── downloads/             # Temporary file storage
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main app
│   │   ├── main.jsx           # Entry point
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom hooks
│   │   ├── utils/             # API client
│   │   └── styles/            # Tailwind styles
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Configuration

### Backend Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3001 | Server port |
| FRONTEND_URL | http://localhost:5173 | CORS origin |
| DOWNLOAD_DIR | ./downloads | Download storage |
| MAX_FILE_SIZE | 524288000 | Max file size (500MB) |
| DOWNLOAD_TIMEOUT | 300000 | Download timeout (5min) |
| MAX_HEIGHT | 1080 | Max video height |
| YT_DLP_PATH | yt-dlp | yt-dlp binary path |

## Legal Disclaimer

⚠️ **Important**: This tool is for educational and personal use only. 

- Only download content you have explicit permission to download
- Respect YouTube's Terms of Service and Instagram's Terms of Use
- Respect copyright laws and creators' rights
- This tool does not bypass any authentication or paywalls
- The developers are not responsible for misuse

## License

MIT License - feel free to use for personal projects.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Troubleshooting

### yt-dlp not found
```bash
# Install yt-dlp globally
pip3 install yt-dlp
# or
brew install yt-dlp
```

### Download fails
- Check if the video is public (private videos require login)
- Verify the URL is correct
- Check backend logs for detailed errors

### Large files timeout
- Increase DOWNLOAD_TIMEOUT in environment
- Check server resources (RAM/CPU)