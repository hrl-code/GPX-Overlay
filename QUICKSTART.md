# Quick Start Guide

## Setup (5 minutes)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install FFmpeg:**
   
   Windows (with Chocolatey):
   ```bash
   choco install ffmpeg
   ```
   
   macOS:
   ```bash
   brew install ffmpeg
   ```
   
   Linux:
   ```bash
   sudo apt install ffmpeg
   ```

3. **Start the app:**
   ```bash
   npm run dev
   ```

## First Overlay (2 minutes)

1. Click **Import GPX File** → Select `examples/sample-ride.gpx`
2. Metrics appear automatically in sidebar
3. Press Play ▶ to preview
4. Click **Edit Style** to customize
5. Click **Export Overlay** when ready

## Tips

- Use **Presets** for quick styling
- Import a video to see overlay in context
- Adjust **time offset** if video/GPX aren't synced
- Export as **ProRes 4444** for best quality
- Use **PNG Sequence** if your editor doesn't support ProRes

## Common Workflows

### Simple Speed Overlay
1. Import GPX
2. Select "Minimal" preset (speed text only)
3. Export as ProRes 4444

### Complete Telemetry
1. Import GPX
2. Select "Complete" preset (all components)
3. Customize positions in Style Editor
4. Export at desired resolution

### Custom Design
1. Import GPX
2. Open Style Editor
3. Toggle components on/off
4. Adjust colors, sizes, positions
5. Save and export

## Keyboard Shortcuts

- **Space**: Play/Pause
- **Arrow Keys**: Scrub timeline
- **Esc**: Close panels

## Export Settings Guide

| Resolution | Use Case | File Size (1 min) |
|-----------|----------|-------------------|
| 720p | Mobile, social media | ~200 MB |
| 1080p | Standard HD video | ~500 MB |
| 4K | Professional/YouTube | ~2 GB |

Frame rates:
- **24 fps**: Cinematic look
- **30 fps**: Standard video
- **60 fps**: Smooth motion, sports

---

Need help? Check the full README.md
