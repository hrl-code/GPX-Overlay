# GPX Speedometer Overlay Generator

Professional application for creating customizable speedometer overlays from GPX files, ready for video editing.

![Status](https://img.shields.io/badge/status-ready-brightgreen)
![Demo](https://img.shields.io/badge/demo-available-blue)

---

## 🚀 Quick Start (Choose Your Mode)

### Mode 1: Browser Demo (Fastest - 30 seconds)

Perfect for testing and development without Electron:

```bash
npm install
npm run dev:renderer
```

Open http://localhost:5173

**Available:**
- ✅ Load sample GPX file
- ✅ Real-time preview
- ✅ Style customization
- ✅ Playback controls

**Not available:** File import, video sync, export (requires Electron)

---

### Mode 2: Full Electron App (Complete Features)

All features including import/export:

```bash
npm install
npm run dev
```

This will:
1. Compile Electron files
2. Start Vite dev server
3. Launch Electron app

**Available:**
- ✅ Everything from demo mode
- ✅ Import your own GPX files
- ✅ Import video for sync
- ✅ Export as ProRes 4444 or PNG sequence

---

## Features

### Data Processing
- **GPX Parsing**: Automatic extraction of coordinates, elevation, timestamps
- **Metric Calculation**: Speed, distance, grade calculated using Haversine formula
- **Smart Interpolation**: Missing data automatically estimated
- **GPS Smoothing**: Moving average filter for clean speed data

### Overlay Components
- Circular speedometer with animated needle
- Digital speed display
- Altitude indicator with icon
- Distance tracker
- Elapsed time
- Grade/slope percentage
- Progress bar
- Elevation graph (optional)

### Customization
- Visual style editor with real-time preview
- Component visibility toggles
- Color, size, and position controls
- Preset system (Default, Minimal, Complete)
- Save custom configurations

### Export
- **ProRes 4444**: Professional codec with alpha channel
- **PNG Sequence**: Frame-by-frame export
- Multiple resolutions: 720p, 1080p, 4K
- Configurable frame rate: 24-60 fps
- Progress tracking

### Video Sync
- Import reference video
- Time offset adjustment
- Frame-accurate synchronization
- Preview overlay on video

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Desktop | Electron 28 |
| UI | React 18 + TypeScript 5 |
| Build | Vite 5 |
| State | Zustand 4 |
| Rendering | Canvas API |
| Video | FFmpeg |
| Parsing | xml2js |

---

## Project Structure

```
gpx-speedometer-overlay/
├── electron/              # Electron main process
│   ├── main.ts           # Window & IPC
│   ├── preload.ts        # Secure bridge
│   └── export-handlers.ts # Export logic
├── src/
│   ├── components/       # React UI (7 files)
│   ├── lib/              # Core logic (4 files)
│   ├── store/            # State management
│   ├── types/            # TypeScript types
│   └── config/           # Presets
├── public/
│   └── examples/         # Sample GPX file
└── dist/                 # Compiled output
```

---

## Usage

### Browser Demo Mode

1. Start dev server: `npm run dev:renderer`
2. Open http://localhost:5173
3. Click "Load Sample GPX"
4. Press Play ▶ to see animated overlay
5. Click "Edit Style" to customize

### Electron Mode

1. Start app: `npm run dev`
2. Click "Import GPX File"
3. Select your `.gpx` file
4. (Optional) Import video for sync
5. Customize overlay style
6. Click "Export Overlay"
7. Choose format and resolution
8. Import result into video editor

---

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- FFmpeg (for ProRes export)

### Install FFmpeg

**Windows:**
```bash
choco install ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt install ffmpeg
```

### Install Dependencies

```bash
npm install
```

---

## Development

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Full Electron app with hot reload |
| `npm run dev:renderer` | Browser demo only (Vite) |
| `npm run build` | Build for production |
| `npm run package` | Create distributable |

### Development Workflow

**Option A: Browser Development (Fast)**
```bash
npm run dev:renderer
# Edit React components with hot reload
# Test overlay rendering and styles
```

**Option B: Full Development**
```bash
npm run dev
# Full Electron environment
# Test import/export features
```

---

## Export Formats

### ProRes 4444
- Apple ProRes 4444 codec
- Alpha channel (transparent background)
- Lossless quality
- Compatible with: DaVinci Resolve, Final Cut Pro, Premiere Pro

### PNG Sequence
- Individual PNG frames
- Alpha channel support
- Frame-by-frame control
- Works with any editor

---

## Architecture

### Data Flow
```
GPX File → Parser → Metrics → Renderer → Canvas → Export
```

### Key Classes

- **GPXParser**: XML parsing, metric calculation
- **OverlayRenderer**: Canvas rendering engine
- **VideoExporter**: FFmpeg export pipeline (Electron only)

### State Management

Uses Zustand for lightweight, reactive state:
- GPX data and metrics
- Overlay style configuration
- Playback state
- Export settings

---

## Performance

- **Rendering**: 60fps real-time preview
- **Export**: ~30-60s for 1 minute @ 1080p/30fps
- **Memory**: Efficient frame-by-frame processing
- **GPU**: Hardware-accelerated Canvas

---

## Troubleshooting

### "window.electron is undefined"

**Solution**: You're running in browser mode. Either:
1. Use demo mode: `npm run dev:renderer` (limited features)
2. Or run full Electron: `npm run dev` (all features)

### Export not working

**In browser mode**: Export is disabled. Use Electron mode.

**In Electron**: Ensure FFmpeg is installed:
```bash
ffmpeg -version
```

### GPX parsing errors

- Ensure valid XML format
- Required: `<trkpt>`, `lat`, `lon` attributes
- Optional: `<time>`, `<ele>` (will be estimated if missing)

---

## Browser vs Electron

| Feature | Browser Demo | Electron |
|---------|-------------|----------|
| Sample GPX | ✅ | ✅ |
| Custom GPX | ❌ | ✅ |
| Video Import | ❌ | ✅ |
| Style Editor | ✅ | ✅ |
| Preview | ✅ | ✅ |
| Export | ❌ | ✅ |
| File Dialogs | ❌ | ✅ |

---

## Examples

Sample GPX file included:
- `public/examples/sample-ride.gpx` - 20 points, ~95 seconds
- Includes elevation, timestamps, speed variation

---

## Building for Production

```bash
# Build all
npm run build

# Package for distribution
npm run package
```

Output in `dist/` directory.

---

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

---

## License

MIT - See LICENSE file

---

## Documentation

- **README.md** (this file) - Main documentation
- **QUICKSTART.md** - 5-minute guide
- **RUNNING_GUIDE.md** - Troubleshooting & modes
- **PROJECT_SUMMARY.md** - Technical overview

---

## Support

Having issues? Check:
1. **RUNNING_GUIDE.md** - Mode selection and fixes
2. **GitHub Issues** - Report bugs
3. Code comments - Inline documentation

---

**Built for professional video editing workflows** 🎬

Supports cycling, running, driving, flying - any GPS activity!
