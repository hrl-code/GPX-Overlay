import React, { useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { OverlayRenderer } from '@/lib/overlay-renderer';
import { GPXParser } from '@/lib/gpx-parser';
import { getCSSFilters, getCSSTransform } from '@/types/video-edits.types';

const PreviewPanel: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<OverlayRenderer | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const {
    gpxMetrics,
    videoFile,
    audioFile,
    overlayStyle,
    currentTime,
    gpxOffset,
    audioOffset,
    videoEdits,
    setVideoDuration,
    setAudioDuration,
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
    const adjustedTime = currentTime - gpxOffset; // Subtract offset to get actual GPX time
    const data = parser.getDataAtTime(gpxMetrics, adjustedTime);
    
    if (data) {
      const progress = adjustedTime / (gpxMetrics.totalTime * 1000);
      rendererRef.current.render(data, progress);
    }
  }, [gpxMetrics, currentTime, gpxOffset]);

  // Handle video metadata
  const handleVideoLoaded = () => {
    if (videoRef.current && isFinite(videoRef.current.duration)) {
      console.log('Video loaded, duration:', videoRef.current.duration);
      setVideoDuration(videoRef.current.duration * 1000);
    }
  };

  // Handle audio metadata
  const handleAudioLoaded = () => {
    if (audioRef.current && isFinite(audioRef.current.duration)) {
      console.log('Audio loaded, duration:', audioRef.current.duration);
      setAudioDuration(audioRef.current.duration * 1000);
    }
  };

  // Sync video playback with current time
  useEffect(() => {
    if (videoRef.current && isFinite(currentTime)) {
      const time = currentTime / 1000;
      if (isFinite(time) && time >= 0) {
        videoRef.current.currentTime = time;
      }
    }
  }, [currentTime]);

  // Sync audio playback with current time
  useEffect(() => {
    if (audioRef.current && isFinite(currentTime) && isFinite(audioOffset)) {
      const audioTime = (currentTime - audioOffset) / 1000;
      if (isFinite(audioTime) && audioTime >= 0 && audioTime <= audioRef.current.duration) {
        audioRef.current.currentTime = audioTime;
      }
    }
  }, [currentTime, audioOffset]);

  // Convert file path to media:// protocol for Electron
  const getMediaUrl = (filePath: string | null) => {
    if (!filePath) return '';
    // Check if running in Electron
    if (window.electron) {
      return `media://${encodeURIComponent(filePath)}`;
    }
    return filePath;
  };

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
          key={getMediaUrl(videoFile)}
          ref={videoRef}
          src={getMediaUrl(videoFile)}
          onLoadedMetadata={handleVideoLoaded}
          style={{
            position: 'absolute',
            maxWidth: '90%',
            maxHeight: '90%',
            opacity: videoEdits.muted ? 0.3 : 0.5,
            filter: getCSSFilters(videoEdits),
            transform: getCSSTransform(videoEdits),
          }}
          muted={videoEdits.muted}
          volume={videoEdits.volume / 100}
        />
      )}

      {/* Audio (hidden) */}
      {audioFile && (
        <audio
          key={getMediaUrl(audioFile)}
          ref={audioRef}
          src={getMediaUrl(audioFile)}
          onLoadedMetadata={handleAudioLoaded}
          style={{ display: 'none' }}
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
