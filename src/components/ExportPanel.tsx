import React, { useState, useMemo, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { OverlayRenderer } from '@/lib/overlay-renderer';
import { GPXParser } from '@/lib/gpx-parser';
import { 
  CODEC_OPTIONS, 
  QUALITY_OPTIONS, 
  getFFmpegParams, 
  estimateFileSize as calculateFileSize,
  type ExportCodec,
  type ExportQuality,
} from '@/types/export.types';
import {
  generateVideoFilters,
  generateSpeedFilter,
  getTrimParameters,
} from '@/types/video-edits.types';
import DraggableModal from './DraggableModal';

interface ExportPanelProps {
  onClose: () => void;
}

const ExportPanel: React.FC<ExportPanelProps> = ({ onClose }) => {
  const {
    gpxMetrics,
    overlayStyle,
    exportCodec,
    exportQuality,
    videoFile,
    videoEdits,
    setExportCodec,
    setExportQuality,
  } = useAppStore();

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState<'frames' | 'encoding'>('frames');
  const [frameRate, setFrameRate] = useState(30);
  const [resolution, setResolution] = useState<'1080p' | '720p' | '4k'>('1080p');

  const resolutions = {
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
    '4k': { width: 3840, height: 2160 },
  };

  // Get current codec info
  const currentCodec = CODEC_OPTIONS.find((c) => c.id === exportCodec);
  const availableQualities = currentCodec?.supportsQuality 
    ? QUALITY_OPTIONS[exportCodec] 
    : [];

  // Calculate estimated file size
  const estimatedSize = useMemo(() => {
    if (!gpxMetrics) return 'Unknown';
    const res = resolutions[resolution];
    return calculateFileSize(
      { codec: exportCodec, quality: exportQuality, frameRate },
      gpxMetrics.totalTime,
      res.width,
      res.height
    );
  }, [gpxMetrics, exportCodec, exportQuality, frameRate, resolution]);

  // Listen for export progress updates from main process
  useEffect(() => {
    const callback = (data: { stage: string; progress: number }) => {
      if (data.stage === 'frames' || data.stage === 'encoding') {
        setExportStage(data.stage);
        setExportProgress(data.progress);
      }
    };
    
    const unsubscribe = window.electron?.onExportProgress(callback);
    return () => {
      unsubscribe?.();
    };
  }, []);

  const handleExport = async () => {
    if (!gpxMetrics) return;

    setIsExporting(true);
    setExportProgress(0);
    setExportStage('frames');

    try {
      // Get export path with correct extension
      const codecInfo = CODEC_OPTIONS.find((c) => c.id === exportCodec);
      if (!codecInfo) throw new Error('Invalid codec selected');

      const exportPath = await window.electron.saveExport({
        codec: exportCodec,
        defaultName: 'overlay',
      });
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
      
      setExportStage('frames');
      for (let i = 0; i < totalFrames; i++) {
        const time = (i / frameRate) * 1000; // milliseconds
        const data = parser.getDataAtTime(gpxMetrics, time);
        
        if (data) {
          const progress = time / (duration * 1000);
          renderer.render(data, progress);
          
          // Export frame as base64
          const dataUrl = canvas.toDataURL('image/png');
          frames.push(dataUrl);
          
          setExportProgress((i + 1) / totalFrames);
        }
      }

      // Export based on codec
      let result;
      
      if (exportCodec === 'png-sequence') {
        // Export as PNG sequence
        result = await window.electron.exportPNGSequence({
          frames,
          outputDir: exportPath,
        });
      } else {
        // Export as video with FFmpeg
        setExportStage('encoding');
        setExportProgress(0);

        const ffmpegParams = getFFmpegParams({
          codec: exportCodec,
          quality: exportQuality,
          frameRate,
        });

        // Generate video filters from edits
        let videoFilters = '';
        let audioFilters = '';
        let trimParams: string[] = [];

        if (videoFile) {
          // Apply video edits
          const baseFilters = generateVideoFilters(videoEdits);
          const speedFilter = generateSpeedFilter(videoEdits.playbackSpeed);

          // Combine base filters with speed filter
          const filterParts: string[] = [];
          if (baseFilters) filterParts.push(baseFilters);
          if (speedFilter.video) filterParts.push(speedFilter.video);
          videoFilters = filterParts.join(',');

          // Audio speed filter
          audioFilters = speedFilter.audio;

          // Trim parameters
          trimParams = getTrimParameters(videoEdits.trimStart, videoEdits.trimEnd);
        }

        result = await window.electron.exportVideo({
          frames,
          outputPath: exportPath,
          frameRate,
          codec: exportCodec,
          quality: exportQuality,
          width: res.width,
          height: res.height,
          ffmpegParams,
          videoInputPath: videoFile || undefined,
          videoFilters: videoFilters || undefined,
          audioFilters: audioFilters || undefined,
          trimParams: trimParams.length > 0 ? trimParams : undefined,
          volumeLevel: videoEdits.volume,
          muted: videoEdits.muted,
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
    <DraggableModal
      title="Exportar Video"
      onClose={onClose}
      width="500px"
    >
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Codec selection */}
          <div>
            <label style={{ fontSize: '14px', color: '#aaa', display: 'block', marginBottom: '8px' }}>
              Formato de Exportación
            </label>
            <select
              value={exportCodec}
              onChange={(e) => setExportCodec(e.target.value as ExportCodec)}
              disabled={isExporting}
              style={{ 
                width: '100%', 
                padding: '10px',
                background: '#2a2a2a',
                color: '#fff',
                border: '1px solid #3a3a3a',
                borderRadius: '6px',
                fontSize: '14px',
              }}
            >
              {CODEC_OPTIONS.map((codec) => (
                <option key={codec.id} value={codec.id}>
                  {codec.name} - {codec.description}
                </option>
              ))}
            </select>
          </div>

          {/* Quality selection */}
          {currentCodec?.supportsQuality && availableQualities.length > 0 && (
            <div>
              <label style={{ fontSize: '14px', color: '#aaa', display: 'block', marginBottom: '8px' }}>
                Calidad
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {availableQualities.map((quality) => (
                  <label
                    key={quality.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      padding: '12px',
                      background: exportQuality === quality.id ? '#00ff8822' : '#2a2a2a',
                      border: exportQuality === quality.id ? '2px solid #00ff88' : '1px solid #3a3a3a',
                      borderRadius: '6px',
                      cursor: isExporting ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <input
                      type="radio"
                      name="quality"
                      value={quality.id}
                      checked={exportQuality === quality.id}
                      onChange={(e) => setExportQuality(e.target.value as ExportQuality)}
                      disabled={isExporting}
                      style={{ marginRight: '12px', marginTop: '2px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                        {quality.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#888' }}>
                        {quality.description}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Resolution */}
          <div>
            <label style={{ fontSize: '14px', color: '#aaa', display: 'block', marginBottom: '8px' }}>
              Resolución
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as any)}
              disabled={isExporting}
              style={{ 
                width: '100%',
                padding: '10px',
                background: '#2a2a2a',
                color: '#fff',
                border: '1px solid #3a3a3a',
                borderRadius: '6px',
                fontSize: '14px',
              }}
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
                {exportStage === 'frames' ? 'Renderizando frames' : 'Codificando video'}: {Math.round(exportProgress * 100)}%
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
                padding: '16px',
                background: '#2a2a2a',
                borderRadius: '6px',
                fontSize: '13px',
                color: '#aaa',
                border: '1px solid #3a3a3a',
              }}
            >
              <div style={{ marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#fff' }}>
                Información de Exportación
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={{ color: '#666', fontSize: '11px' }}>DURACIÓN</div>
                  <div style={{ color: '#fff' }}>{Math.round(gpxMetrics.totalTime)}s</div>
                </div>
                <div>
                  <div style={{ color: '#666', fontSize: '11px' }}>FRAMES</div>
                  <div style={{ color: '#fff' }}>{Math.ceil(gpxMetrics.totalTime * frameRate)}</div>
                </div>
                <div>
                  <div style={{ color: '#666', fontSize: '11px' }}>TAMAÑO ESTIMADO</div>
                  <div style={{ color: '#00ff88', fontWeight: 600 }}>{estimatedSize}</div>
                </div>
                <div>
                  <div style={{ color: '#666', fontSize: '11px' }}>CODEC</div>
                  <div style={{ color: '#fff' }}>{currentCodec?.name.split(' ')[0]}</div>
                </div>
              </div>
            </div>
          )}

          {/* Export button */}
          <button
            onClick={handleExport}
            disabled={isExporting || !gpxMetrics}
            style={{
              width: '100%',
              padding: '16px',
              background: isExporting || !gpxMetrics ? '#3a3a3a' : '#00ff88',
              color: isExporting || !gpxMetrics ? '#666' : '#000',
              fontSize: '16px',
              fontWeight: 600,
              borderRadius: '8px',
              cursor: isExporting || !gpxMetrics ? 'not-allowed' : 'pointer',
              border: 'none',
              transition: 'all 0.2s',
            }}
          >
            {isExporting ? 'Exportando...' : 'Iniciar Exportación'}
          </button>
        </div>
    </DraggableModal>
  );
};

export default ExportPanel;
