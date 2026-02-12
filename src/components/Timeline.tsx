import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';

const Timeline: React.FC = () => {
  const {
    gpxMetrics,
    videoDuration,
    currentTime,
    isPlaying,
    setCurrentTime,
    setIsPlaying,
  } = useAppStore();

  const [isDragging, setIsDragging] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();

  const duration = gpxMetrics ? gpxMetrics.totalTime * 1000 : (videoDuration ? videoDuration * 1000 : 0);

  // Playback animation
  useEffect(() => {
    if (isPlaying && duration > 0) {
      let lastTime = Date.now();
      
      const animate = () => {
        const now = Date.now();
        const delta = now - lastTime;
        lastTime = now;

        setCurrentTime(Math.min(currentTime + delta, duration));

        if (currentTime >= duration) {
          setIsPlaying(false);
        } else {
          animationRef.current = requestAnimationFrame(animate);
        }
      };

      animationRef.current = requestAnimationFrame(animate);

      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [isPlaying, currentTime, duration, setCurrentTime, setIsPlaying]);

  const handlePlayPause = () => {
    if (currentTime >= duration) {
      setCurrentTime(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current || duration === 0) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = x / rect.width;
    const newTime = ratio * duration;

    setCurrentTime(Math.max(0, Math.min(newTime, duration)));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleTimelineClick(e);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      handleTimelineClick(e as any);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      style={{
        height: '80px',
        background: '#1e1e1e',
        borderTop: '1px solid #2a2a2a',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: '16px',
      }}
    >
      {/* Play/Pause button */}
      <button
        onClick={handlePlayPause}
        disabled={duration === 0}
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: '#00ff88',
          color: '#000',
          fontSize: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {isPlaying ? '❚❚' : '▶'}
      </button>

      {/* Time display */}
      <div style={{ fontSize: '14px', color: '#aaa', minWidth: '120px', flexShrink: 0 }}>
        {formatTime(currentTime)} / {formatTime(duration)}
      </div>

      {/* Timeline */}
      <div
        ref={timelineRef}
        onMouseDown={handleMouseDown}
        style={{
          flex: 1,
          height: '6px',
          background: '#3a3a3a',
          borderRadius: '3px',
          position: 'relative',
          cursor: 'pointer',
        }}
      >
        {/* Progress bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${progress}%`,
            background: '#00ff88',
            borderRadius: '3px',
            pointerEvents: 'none',
          }}
        />

        {/* Playhead */}
        <div
          style={{
            position: 'absolute',
            left: `${progress}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '14px',
            height: '14px',
            borderRadius: '50%',
            background: '#fff',
            border: '2px solid #00ff88',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export default Timeline;
