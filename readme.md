# GPX Overlay Video Editor

**Professional all-in-one video editor with GPS overlay creation for action sports and outdoor activities**

![Status](https://img.shields.io/badge/status-production-brightgreen)
![Version](https://img.shields.io/badge/version-2.0-blue)

Transform your GPS activity recordings into professional videos with custom overlays, video editing capabilities, and real-time effects.

---

## ✨ What's New in 2.0

🎮 **Playback Controls** - Frame-accurate playback with play, pause, stop, and seek controls
🎬 **Video Editor Panel** - Comprehensive editing tools (trim, transform, filters, speed)
🎨 **Real-time Filters** - Apply brightness, contrast, saturation, blur, and more
🔄 **Transform Tools** - Scale, rotate, flip, and position your videos
⚡ **Speed Control** - Create slow-motion or time-lapse effects
📐 **Advanced Timeline** - Visual timeline with markers and precise navigation
🎯 **Context Menus** - Right-click anywhere for quick actions
🪟 **Draggable Modals** - Flexible UI with movable panels

---

## 🚀 Quick Start

### Option 1: Browser Demo (30 seconds)
```bash
npm install
npm run dev:renderer
```
Open http://localhost:5173 - Perfect for testing overlays and UI

**Available:** Sample GPX, real-time preview, style editor, playback controls
**Not available:** File import, video sync, export

### Option 2: Full Desktop App (Recommended)
```bash
npm install
npm run dev
```

**All features unlocked:**
- ✅ Import GPX files and videos
- ✅ Full video editing suite
- ✅ Apply filters and transformations
- ✅ Export as ProRes 4444 or PNG sequence
- ✅ Professional timeline controls

---

## 🎯 Core Features

### GPS Overlay System
- **Circular Speedometer** with smooth animated needle
- **Digital Speed Display** with configurable units (km/h, mph, m/s)
- **Altitude Indicator** with elevation graph
- **Distance Tracker** with total and segment distance
- **Grade/Slope Meter** for climbs and descents
- **Elapsed Time** display
- **Progress Bar** with visual timeline
- **Customizable Styles** - colors, fonts, sizes, positions

### Video Editing Suite

#### 🎮 Playback Controls
- Play, pause, and stop controls
- Skip forward/backward (5s increments)
- Scrub through timeline with precision
- Real-time time display (MM:SS)
- Automatic playback management

#### ✂️ Trim & Cut
- Set custom start and end points
- Trim beginning and end of video
- Visual timeline markers
- Frame-accurate cutting

#### 🔄 Transform Tools
- **Scale** - Resize from 25% to 200%
- **Rotate** - Any angle from -180° to 180°
- **Flip** - Horizontal and vertical mirroring
- **Position** - Translate X/Y coordinates
- Real-time preview of all transformations

#### 🎨 Filters & Effects
- **Brightness** - Adjust exposure (-100 to +100)
- **Contrast** - Enhance or soften (-100 to +100)
- **Saturation** - Color intensity control (-100 to +100)
- **Hue Rotation** - Color shift (0-360°)
- **Blur** - Gaussian blur (0-20px)
- **Grayscale** - Black and white effect (0-100%)
- **Sepia** - Vintage film look (0-100%)
- **Invert** - Negative colors effect (0-100%)
- All filters apply in real-time with live preview

#### ⚡ Speed Control
- **Playback Speed** - 0.25x to 4x
- Slow motion effects (0.25x, 0.5x)
- Time-lapse acceleration (2x, 4x)
- Maintains audio pitch (optional)

### Data Processing & Analysis
- **GPX Parsing** - Automatic extraction of coordinates, elevation, timestamps
- **Metric Calculation** - Speed, distance, grade using Haversine formula
- **Smart Interpolation** - Fill missing GPS data automatically
- **GPS Smoothing** - Moving average filter for clean speed curves
- **Multi-format Support** - Standard GPX, GPX 1.0/1.1

### Export Options

#### ProRes 4444 (Professional)
- Apple ProRes 4444 codec
- Alpha channel for transparency
- Lossless quality
- Compatible with: DaVinci Resolve, Final Cut Pro, Premiere Pro, After Effects

#### PNG Sequence
- Individual PNG frames
- Full alpha channel support
- Frame-by-frame precision
- Universal compatibility

#### Export Settings
- **Resolutions**: 720p, 1080p, 4K (3840×2160)
- **Frame Rates**: 24, 25, 30, 50, 60 fps
- **Progress Tracking** - Real-time export progress
- **Batch Export** - Multiple configurations

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Desktop** | Electron 28 | Cross-platform desktop app |
| **UI Framework** | React 18 + TypeScript 5 | Modern component architecture |
| **Build Tool** | Vite 5 | Lightning-fast HMR |
| **State Management** | Zustand 4 | Minimal, reactive state |
| **Rendering** | Canvas API | Hardware-accelerated graphics |
| **Video Processing** | FFmpeg | Professional video encoding |
| **GPS Parsing** | xml2js | GPX file parsing |
| **Styling** | CSS-in-JS | Dynamic, scoped styles |

---

## 📁 Project Structure

```
gpx-overlay-editor/
├── electron/                    # Electron main process
│   ├── main.ts                 # Application window & IPC
│   ├── preload.ts              # Secure API bridge
│   └── export-handlers.ts      # Export pipeline logic
├── src/
│   ├── components/             # React UI components
│   │   ├── PlaybackControls.tsx       # ▶️ Playback interface
│   │   ├── VideoEditorPanel.tsx       # 🎬 Editor modal
│   │   ├── Timeline.tsx               # 📊 Visual timeline
│   │   ├── PreviewPanel.tsx           # 🖼️ Video preview
│   │   ├── StyleEditor.tsx            # 🎨 Style customization
│   │   ├── ExportPanel.tsx            # 💾 Export options
│   │   ├── Sidebar.tsx                # 📁 File management
│   │   ├── ContextMenu.tsx            # 🖱️ Right-click menus
│   │   └── DraggableModal.tsx         # 🪟 Movable dialogs
│   ├── hooks/
│   │   └── usePlayback.ts             # ⏯️ Playback logic
│   ├── lib/                    # Core business logic
│   │   ├── gpx-parser.ts              # GPS data parsing
│   │   ├── metrics-calculator.ts      # Speed/distance calculations
│   │   ├── overlay-renderer.ts        # Canvas rendering
│   │   └── video-exporter.ts          # Export pipeline
│   ├── store/
│   │   └── app-store.ts               # Global state management
│   ├── types/                  # TypeScript definitions
│   │   ├── export.types.ts            # Export configurations
│   │   ├── timeline.types.ts          # Timeline structures
│   │   └── video-edits.types.ts       # Video edit definitions
│   └── config/
│       └── presets.ts                 # Style presets
├── public/
│   └── examples/
│       └── sample-ride.gpx            # Demo GPS data
└── dist/                       # Compiled output
```

---

## 📖 Complete Usage Guide

### 1. Import Your Content

**Load GPS Data:**
```
Click "Import GPX File" → Select your .gpx file
```
The app will automatically parse coordinates, speed, elevation, and timestamps.

**Load Video (Optional):**
```
Click "Import Video" → Select MP4/MOV/AVI
```
Video will appear in preview panel with overlay synchronized.

### 2. Customize Your Overlay

**Open Style Editor:**
```
Click "Edit Style" button in sidebar
```

**Configure Components:**
- Toggle visibility of each overlay element
- Adjust colors with color picker
- Resize components (scale 50%-200%)
- Reposition elements on canvas
- Choose from presets: Default, Minimal, Complete, Sport

**Real-time Preview:**
All changes appear instantly in the preview panel

### 3. Edit Your Video

**Open Video Editor:**
```
Right-click preview → "Edit Video"
or
Click video settings icon
```

**Trim Tab:**
- Set start time (trim beginning)
- Set end time (trim ending)
- Preview trimmed region

**Transform Tab:**
- Adjust scale slider (25%-200%)
- Rotate dial (-180° to 180°)
- Enable horizontal/vertical flip
- Translate position (X/Y coordinates)

**Filters Tab:**
- Fine-tune brightness, contrast, saturation
- Apply artistic effects: grayscale, sepia, invert
- Add blur for depth effects
- Rotate hue for color shifts

**Speed Tab:**
- Choose playback speed: 0.25x - 4x
- Create slow-mo or time-lapse
- Preview speed changes in real-time

### 4. Export Your Video

**Open Export Panel:**
```
Click "Export Overlay" in sidebar
```

**Configure Settings:**
1. **Format**: ProRes 4444 (with alpha) or PNG Sequence
2. **Resolution**: 720p, 1080p, or 4K
3. **Frame Rate**: 24, 30, or 60 fps
4. **Output Path**: Choose destination folder

**Start Export:**
```
Click "Start Export"
Monitor progress bar
Wait for completion notification
```

**Import to Video Editor:**
- DaVinci Resolve: Import → Select output file → Drag to timeline
- Premiere Pro: Import → Place over video → Set blend mode
- Final Cut Pro: Import → Add to compound clip

---

## ⚙️ Installation & Setup

### Prerequisites
- **Node.js** 18 or higher
- **npm** or yarn
- **FFmpeg** (for video export)

### Install FFmpeg

**Windows (with Chocolatey):**
```bash
choco install ffmpeg
```

**macOS (with Homebrew):**
```bash
brew install ffmpeg
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install ffmpeg
```

**Verify Installation:**
```bash
ffmpeg -version
```

### Install Project Dependencies

```bash
# Clone or download repository
cd gpx-overlay-editor

# Install dependencies
npm install

# Run development server (browser demo)
npm run dev:renderer

# OR run full Electron app
npm run dev
```

---

## 🔧 Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Launch full Electron app with hot reload |
| `npm run dev:renderer` | Browser-only demo (fast development) |
| `npm run build` | Build production bundles |
| `npm run package` | Create distributable installer |
| `npm run build:electron` | Compile Electron TypeScript |
| `npm run build:renderer` | Build React app with Vite |

### Development Workflow

**Fast UI Development (Browser):**
```bash
npm run dev:renderer
# Edit React components
# Changes reflect instantly (HMR)
# Test overlay styles and animations
```

**Full Feature Testing (Electron):**
```bash
npm run dev
# Test file imports
# Test video export
# Test system integration
```

### Architecture Overview

**Data Flow:**
```
GPX File → Parser → Metrics Calculator → State Store
                                            ↓
Video File → Video Element ← Renderer ← Timeline ← Playback Controls
                                            ↓
                                    Canvas Preview
                                            ↓
                              Export Pipeline → FFmpeg → Output
```

**Key Classes:**

- **GPXParser** - Parses GPX XML, extracts trackpoints, calculates metrics
- **OverlayRenderer** - Renders speedometer, graphs, and data to canvas
- **VideoExporter** - Manages FFmpeg encoding pipeline
- **AppStore (Zustand)** - Centralized reactive state management

**State Management:**

```typescript
interface AppStore {
  // GPS Data
  gpxData: GPXTrack | null
  gpxMetrics: GPXMetrics | null
  
  // Video
  videoUrl: string | null
  videoDuration: number | null
  videoEdits: VideoEdits
  
  // Playback
  isPlaying: boolean
  currentTime: number
  
  // Overlay Style
  overlayStyle: OverlayStyle
  
  // Export
  exportSettings: ExportSettings
}
```

---

## 🎨 Customization Examples

### Creating Custom Presets

Edit `src/config/presets.ts`:

```typescript
export const customPreset: OverlayStyle = {
  speedometer: {
    visible: true,
    size: 180,
    position: { x: 50, y: 50 },
    color: '#00ff88',
    needleColor: '#ff0055',
  },
  digitalSpeed: {
    visible: true,
    fontSize: 48,
    color: '#ffffff',
    unit: 'km/h',
  },
  // ... more options
};
```

### Adding Custom Filters

Edit `src/types/video-edits.types.ts`:

```typescript
export interface VideoFilters {
  brightness: number;    // -100 to 100
  contrast: number;      // -100 to 100
  saturation: number;    // -100 to 100
  hueRotate: number;     // 0 to 360
  blur: number;          // 0 to 20
  grayscale: number;     // 0 to 100
  sepia: number;         // 0 to 100
  invert: number;        // 0 to 100
  // Add custom filters here
}
```

---

## 🚀 Performance Optimization

### Real-time Rendering
- **60 FPS Preview** - Hardware-accelerated canvas rendering
- **Efficient Re-renders** - React memo and useCallback optimization
- **Requestanimationframe** - Smooth animation loop

### Export Performance
- **Parallel Processing** - Multi-threaded FFmpeg encoding
- **Memory Management** - Frame-by-frame processing (no full video in RAM)
- **Benchmark** - ~30-60s for 1 minute @ 1080p/30fps

### Best Practices
- Use 1080p for most projects (good balance)
- 4K only when necessary (4x slower export)
- PNG sequence for maximum quality/control
- ProRes for standard professional workflow

---

## 🐛 Troubleshooting

### Common Issues

**Problem:** "window.electron is undefined"
**Solution:** You're in browser mode. Use `npm run dev` for full features, or `npm run dev:renderer` for demo mode only.

---

**Problem:** Export fails or FFmpeg error
**Solution:** 
```bash
# Verify FFmpeg installation
ffmpeg -version

# Reinstall if needed
# Windows: choco install ffmpeg
# macOS: brew install ffmpeg
# Linux: sudo apt install ffmpeg
```

---

**Problem:** GPX file won't parse
**Solution:** 
- Ensure valid XML format
- Required tags: `<trkpt>` with `lat` and `lon` attributes
- Optional: `<time>`, `<ele>` (will be estimated if missing)
- Try opening GPX in text editor to check structure

---

**Problem:** Video and GPS out of sync
**Solution:**
- Use time offset adjustment in sidebar
- Match video start time with GPS start time
- Trim video to match GPS activity duration

---

**Problem:** Overlay not visible in export
**Solution:**
- Check overlay visibility toggles in Style Editor
- Increase component sizes and opacity
- Preview in app before exporting

---

**Problem:** Slow playback or laggy preview
**Solution:**
- Reduce preview resolution (use 720p for editing)
- Close other GPU-intensive applications
- Disable filters temporarily while editing

---

## 📊 Browser vs Electron Feature Matrix

| Feature | Browser Demo | Electron App |
|---------|--------------|--------------|
| Load Sample GPX | ✅ | ✅ |
| Import Custom GPX | ❌ | ✅ |
| Import Video | ❌ | ✅ |
| Playback Controls | ✅ | ✅ |
| Style Editor | ✅ | ✅ |
| Video Editor Panel | ✅ | ✅ |
| Real-time Filters | ✅ | ✅ |
| Transform Tools | ✅ | ✅ |
| Preview | ✅ | ✅ |
| Export Video | ❌ | ✅ |
| ProRes Export | ❌ | ✅ |
| PNG Sequence Export | ❌ | ✅ |
| File Dialogs | ❌ | ✅ |

---

## 🎓 Use Cases

### Cycling & Mountain Biking
- Show speed, elevation gain, grade on climbs
- Highlight max speed on descents
- Display total distance and ride time

### Running & Trail Running
- Track pace and elevation profile
- Show heart rate zones (if in GPX)
- Display split times

### Skiing & Snowboarding
- Show speed on slopes
- Display vertical descent
- Track run count and total distance

### Driving & Motorsports
- Display speed and G-forces
- Track lap times
- Show racing line analysis

### Drone & Aviation
- Show altitude and airspeed
- Display flight path
- Track total flight time

### Boating & Sailing
- Show speed over water
- Display GPS track on map overlay
- Track distance covered

---

## 🔐 Privacy & Data

- **All processing is local** - No data sent to servers
- **No telemetry or tracking**
- **No account required**
- **Your GPX and videos stay on your device**

---

## 📄 License

MIT License - Free for personal and commercial use

See [LICENSE](LICENSE) file for details

---

## 🤝 Contributing

Contributions welcome!

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 🌟 Roadmap

**Upcoming Features:**
- [ ] Map overlay with GPS track visualization
- [ ] Heart rate and power meter support
- [ ] Multi-language support (ES, FR, DE, IT)
- [ ] Cloud presets sharing
- [ ] Mobile companion app
- [ ] Live GPS tracking and recording
- [ ] 3D terrain visualization
- [ ] Advanced audio sync and waveform editing

---

## 📞 Support & Community

- **Issues & Bugs** - [GitHub Issues](https://github.com/hrl-code/GPX-Overlay/issues)
- **Documentation** - [Wiki](https://github.com/hrl-code/GPX-Overlay/wiki)
- **Discussions** - [GitHub Discussions](https://github.com/hrl-code/GPX-Overlay/discussions)

---

## 📚 Additional Resources

- **Sample GPX Files** - `public/examples/` directory
- **API Documentation** - JSDoc comments in source code
- **Video Tutorials** - Coming soon
- **Community Presets** - Share your custom styles

---

**Built for creators, athletes, and outdoor enthusiasts** 🏔️🚴⛷️

*Transform your GPS adventures into professional videos*
