import React from 'react';
import { useAppStore } from '@/store/app-store';

const PlaybackControls: React.FC = () => {
  const {
    isPlaying,
    currentTime,
    gpxMetrics,
    videoDuration,
    setIsPlaying,
    setCurrentTime,
  } = useAppStore();

  // Calculate total duration from all sources
  const totalDuration = Math.max(
    gpxMetrics ? gpxMetrics.totalTime * 1000 : 0,
    videoDuration ? videoDuration * 1000 : 0,
    60000 // Minimum 1 minute
  );

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSkipBackward = () => {
    setCurrentTime(Math.max(0, currentTime - 5000));
  };

  const handleSkipForward = () => {
    setCurrentTime(Math.min(totalDuration, currentTime + 5000));
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
  };

  // Format time as MM:SS
  const formatTime = (ms: number) => {
    if (!isFinite(ms) || ms < 0) return '0:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        height: '60px',
        background: '#222',
        borderTop: '1px solid #333',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: '16px',
      }}
    >
      {/* Playback buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={handleStop}
          style={{
            width: '36px',
            height: '36px',
            background: '#2a2a2a',
            color: '#fff',
            border: '1px solid #3a3a3a',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Stop"
        >
          ■
        </button>
        
        <button
          onClick={handleSkipBackward}
          style={{
            width: '36px',
            height: '36px',
            background: '#2a2a2a',
            color: '#fff',
            border: '1px solid #3a3a3a',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Skip -5s"
        >
          ⏮
        </button>

        <button
          onClick={handlePlayPause}
          style={{
            width: '36px',
            height: '36px',
            background: '#00ff88',
            color: '#000',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        <button
          onClick={handleSkipForward}
          style={{
            width: '36px',
            height: '36px',
            background: '#2a2a2a',
            color: '#fff',
            border: '1px solid #3a3a3a',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Skip +5s"
        >
          ⏭
        </button>
      </div>

      {/* Time display */}
      <div
        style={{
          fontSize: '14px',
          color: '#fff',
          fontFamily: 'monospace',
          minWidth: '100px',
        }}
      >
        {formatTime(currentTime)} / {formatTime(totalDuration)}
      </div>

      {/* Seek bar */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <input
          type="range"
          min={0}
          max={totalDuration}
          value={isFinite(currentTime) ? currentTime : 0}
          onChange={handleSeek}
          style={{
            width: '100%',
            height: '4px',
            background: '#3a3a3a',
            borderRadius: '2px',
            outline: 'none',
            cursor: 'pointer',
          }}
        />
      </div>

      {/* Info badge */}
      {gpxMetrics && (
        <div
          style={{
            padding: '6px 12px',
            background: '#2a2a2a',
            borderRadius: '4px',
            fontSize: '12px',
            color: '#aaa',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>📍 GPX</span>
          <span style={{ color: '#00ff88' }}>
            {gpxMetrics.totalDistance.toFixed(1)} km
          </span>
        </div>
      )}
    </div>
  );
};

export default PlaybackControls;
