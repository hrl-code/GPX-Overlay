import React, { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { OverlayRenderer } from '@/lib/overlay-renderer';
import { GPXParser } from '@/lib/gpx-parser';

interface ExportPanelProps {
  onClose: () => void;
}

const ExportPanel: React.FC<ExportPanelProps> = ({ onClose }) => {
  const {
    gpxMetrics,
    overlayStyle,
    exportFormat,
    setExportFormat,
  } = useAppStore();

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [frameRate, setFrameRate] = useState(30);
  const [resolution, setResolution] = useState<'1080p' | '720p' | '4k'>('1080p');

  const resolutions = {
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
    '4k': { width: 3840, height: 2160 },
  };

  const handleExport = async () => {
    if (!gpxMetrics) return;

    setIsExporting(true);
    setExportProgress(0);

    try {
      // Get export path
      const exportPath = await window.electron.saveExport();
      if (!exportPath) {
        setIsExporting(false);
        return;
      }

      // Create temporary canvas for rendering
      const canvas = document.createElement('canvas');
      const res = resolutions[resolution];
      const renderer = new OverlayRenderer(canvas, {
        ...overlayStyle,
        width: res.width,
        height: res.height,
      });

      // Calculate total frames
      const duration = gpxMetrics.totalTime; // seconds
      const totalFrames = Math.ceil(duration * frameRate);
      const frames: string[] = [];

      // Render all frames
      const parser = new GPXParser();
      
      for (let i = 0; i < totalFrames; i++) {
        const time = (i / frameRate) * 1000; // milliseconds
        const data = parser.getDataAtTime(gpxMetrics, time);
        
        if (data) {
          const progress = time / (duration * 1000);
          renderer.render(data, progress);
          
          // Export frame as base64
          const dataUrl = canvas.toDataURL('image/png');
          frames.push(dataUrl);
          
          setExportProgress((i + 1) / totalFrames * 0.8); // 80% for rendering
        }
      }

      // Export based on format
      let result;
      
      if (exportFormat === 'prores') {
        // Export as ProRes 4444
        result = await (window.electron as any).exportProRes({
          frames,
          outputPath,
          frameRate,
        });
      } else {
        // Export as PNG sequence
        result = await (window.electron as any).exportPNGSequence({
          frames,
          outputDir: exportPath,
        });
      }

      if (result.success) {
        setExportProgress(1);
        alert('Export completed successfully!');
        onClose();
      } else {
        throw new Error(result.error || 'Export failed');
      }

    } catch (error) {
      console.error('Export error:', error);
      alert(`Export failed: ${error}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '500px',
          background: '#222',
          borderRadius: '8px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Export Overlay</h2>
          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              background: 'transparent',
              color: '#aaa',
              fontSize: '24px',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Format selection */}
          <div>
            <label style={{ fontSize: '14px', color: '#aaa', display: 'block', marginBottom: '8px' }}>
              Export Format
            </label>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value as any)}
              disabled={isExporting}
              style={{ width: '100%' }}
            >
              <option value="prores">ProRes 4444 (with alpha)</option>
              <option value="png-sequence">PNG Sequence</option>
            </select>
          </div>

          {/* Resolution */}
          <div>
            <label style={{ fontSize: '14px', color: '#aaa', display: 'block', marginBottom: '8px' }}>
              Resolution
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as any)}
              disabled={isExporting}
              style={{ width: '100%' }}
            >
              <option value="720p">HD 720p (1280×720)</option>
              <option value="1080p">Full HD 1080p (1920×1080)</option>
              <option value="4k">4K UHD (3840×2160)</option>
            </select>
          </div>

          {/* Frame rate */}
          <div>
            <label style={{ fontSize: '14px', color: '#aaa', display: 'block', marginBottom: '8px' }}>
              Frame Rate: {frameRate} fps
            </label>
            <input
              type="range"
              min="24"
              max="60"
              value={frameRate}
              onChange={(e) => setFrameRate(Number(e.target.value))}
              disabled={isExporting}
              style={{ width: '100%' }}
            />
          </div>

          {/* Progress bar */}
          {isExporting && (
            <div>
              <div style={{ fontSize: '14px', color: '#aaa', marginBottom: '8px' }}>
                Exporting: {Math.round(exportProgress * 100)}%
              </div>
              <div
                style={{
                  height: '8px',
                  background: '#3a3a3a',
                  borderRadius: '4px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${exportProgress * 100}%`,
                    background: '#00ff88',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          )}

          {/* Export info */}
          {gpxMetrics && (
            <div
              style={{
                padding: '12px',
                background: '#2a2a2a',
                borderRadius: '6px',
                fontSize: '13px',
                color: '#aaa',
              }}
            >
              <div>Duration: {Math.round(gpxMetrics.totalTime)}s</div>
              <div>Frames: {Math.ceil(gpxMetrics.totalTime * frameRate)}</div>
              <div>File size: ~{estimateFileSize(gpxMetrics.totalTime, frameRate, resolution)}</div>
            </div>
          )}

          {/* Export button */}
          <button
            onClick={handleExport}
            disabled={isExporting || !gpxMetrics}
            style={{
              width: '100%',
              padding: '14px',
              background: '#00ff88',
              color: '#000',
              fontSize: '16px',
              fontWeight: 600,
              borderRadius: '6px',
              cursor: isExporting || !gpxMetrics ? 'not-allowed' : 'pointer',
              opacity: isExporting || !gpxMetrics ? 0.5 : 1,
            }}
          >
            {isExporting ? 'Exporting...' : 'Start Export'}
          </button>
        </div>
      </div>
    </div>
  );
};

function estimateFileSize(duration: number, frameRate: number, resolution: string): string {
  const frames = duration * frameRate;
  const pixelsPerFrame = resolution === '4k' ? 8294400 : resolution === '1080p' ? 2073600 : 921600;
  const bytesPerFrame = pixelsPerFrame * 4; // RGBA
  const totalMB = (frames * bytesPerFrame) / (1024 * 1024);
  
  if (totalMB > 1024) {
    return `${(totalMB / 1024).toFixed(1)} GB`;
  }
  return `${totalMB.toFixed(0)} MB`;
}

export default ExportPanel;
