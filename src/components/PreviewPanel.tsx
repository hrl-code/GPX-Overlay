import React, { useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { OverlayRenderer } from '@/lib/overlay-renderer';
import { GPXParser } from '@/lib/gpx-parser';

const PreviewPanel: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<OverlayRenderer | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const {
    gpxMetrics,
    videoFile,
    overlayStyle,
    currentTime,
    timeOffset,
    setVideoDuration,
  } = useAppStore();

  // Initialize renderer
  useEffect(() => {
    if (canvasRef.current && !rendererRef.current) {
      rendererRef.current = new OverlayRenderer(canvasRef.current, overlayStyle);
    }
  }, [overlayStyle]);

  // Update renderer style when changed
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.updateStyle(overlayStyle);
    }
  }, [overlayStyle]);

  // Render frame when time changes
  useEffect(() => {
    if (!gpxMetrics || !rendererRef.current) return;

    const parser = new GPXParser();
    const adjustedTime = currentTime + timeOffset;
    const data = parser.getDataAtTime(gpxMetrics, adjustedTime);
    
    if (data) {
      const progress = adjustedTime / (gpxMetrics.totalTime * 1000);
      rendererRef.current.render(data, progress);
    }
  }, [gpxMetrics, currentTime, timeOffset]);

  // Handle video metadata
  const handleVideoLoaded = () => {
    if (videoRef.current) {
      setVideoDuration(videoRef.current.duration);
    }
  };

  // Sync video playback with current time
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = currentTime / 1000;
    }
  }, [currentTime]);

  return (
    <div
      style={{
        flex: 1,
        background: '#1a1a1a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Video background (if loaded) */}
      {videoFile && (
        <video
          ref={videoRef}
          src={videoFile}
          onLoadedMetadata={handleVideoLoaded}
          style={{
            position: 'absolute',
            maxWidth: '90%',
            maxHeight: '90%',
            opacity: 0.5,
          }}
        />
      )}

      {/* Overlay canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: videoFile ? 'absolute' : 'relative',
          maxWidth: '90%',
          maxHeight: '90%',
          border: '1px solid #333',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        }}
      />

      {/* No data message */}
      {!gpxMetrics && (
        <div
          style={{
            position: 'absolute',
            color: '#666',
            fontSize: '18px',
            textAlign: 'center',
          }}
        >
          Import a GPX file to start
        </div>
      )}
    </div>
  );
};

export default PreviewPanel;
