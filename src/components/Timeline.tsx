import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/app-store';
import ContextMenu from './ContextMenu';
import { 
  formatTime, 
  timeToPixels, 
  pixelsToTime, 
  snapToGrid,
  type TimelineTrack 
} from '@/types/timeline.types';

interface TimelineProps {
  height?: number;
  onOpenVideoEditor?: () => void;
  onOpenVideoEditorWithTab?: (tab: 'trim' | 'transform' | 'filters' | 'speed') => void;
}

const Timeline: React.FC<TimelineProps> = ({ height = 200, onOpenVideoEditor, onOpenVideoEditorWithTab }) => {
  const {
    timelineTracks,
    currentTime,
    timelineZoom,
    isPlaying,
    gpxOffset,
    audioOffset,
    videoFile,
    audioFile,
    setCurrentTime,
    setTimelineZoom,
    updateTimelineTrack,
    removeTimelineTrack,
    setGPXOffset,
    setAudioOffset,
    setVideoFile,
    setAudioFile,
    resetVideoEdits,
  } = useAppStore();

  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTrackId, setDragTrackId] = useState<string | null>(null);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartTime, setDragStartTime] = useState(0);
  const [isScrubbingPlayhead, setIsScrubbingPlayhead] = useState(false);
  
  // Context menu state
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    trackId: string;
  } | null>(null);

  // Calculate total duration
  const totalDuration = Math.max(
    ...timelineTracks.map((t) => t.startTime + t.duration),
    60000 // Minimum 1 minute
  );

  const timelineWidth = timeToPixels(totalDuration, timelineZoom);

  // Handle playhead scrubbing
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left + timelineRef.current.scrollLeft;
    const time = pixelsToTime(x, timelineZoom);
    setCurrentTime(Math.max(0, Math.min(time, totalDuration)));
  };

  // Handle track dragging
  const handleTrackMouseDown = (e: React.MouseEvent, trackId: string) => {
    e.stopPropagation();
    const track = timelineTracks.find((t) => t.id === trackId);
    if (!track || track.locked) return;

    setIsDragging(true);
    setDragTrackId(trackId);
    setDragStartX(e.clientX);
    setDragStartTime(track.startTime);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !dragTrackId) return;

    const deltaX = e.clientX - dragStartX;
    const deltaTime = pixelsToTime(deltaX, timelineZoom);
    const newStartTime = snapToGrid(Math.max(0, dragStartTime + deltaTime), 100);

    const track = timelineTracks.find((t) => t.id === dragTrackId);
    if (track) {
      updateTimelineTrack(dragTrackId, { startTime: newStartTime });
      
      // Update offsets for specific track types
      if (track.type === 'gpx') {
        setGPXOffset(newStartTime);
      } else if (track.type === 'audio') {
        setAudioOffset(newStartTime);
      }
    }
  }, [isDragging, dragTrackId, dragStartX, dragStartTime, timelineZoom, timelineTracks, updateTimelineTrack, setGPXOffset, setAudioOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragTrackId(null);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Handle right-click context menu
  const handleTrackContextMenu = (e: React.MouseEvent, trackId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      trackId,
    });
  };

  // Context menu actions
  const handleToggleTrack = (trackId: string) => {
    const track = timelineTracks.find((t) => t.id === trackId);
    if (track) {
      updateTimelineTrack(trackId, { enabled: !track.enabled });
    }
  };

  const handleLockTrack = (trackId: string) => {
    const track = timelineTracks.find((t) => t.id === trackId);
    if (track) {
      updateTimelineTrack(trackId, { locked: !track.locked });
    }
  };

  const handleRemoveTrack = (trackId: string) => {
    const track = timelineTracks.find((t) => t.id === trackId);
    if (!track) return;

    const confirmMessage = `¿Eliminar la pista "${track.name}"?`;
    if (confirm(confirmMessage)) {
      removeTimelineTrack(trackId);
      
      // Clear associated file from store
      if (track.type === 'video') {
        setVideoFile(null);
        resetVideoEdits();
      } else if (track.type === 'audio') {
        setAudioFile(null);
      }
    }
  };

  const handleResetTrackPosition = (trackId: string) => {
    const track = timelineTracks.find((t) => t.id === trackId);
    if (track) {
      updateTimelineTrack(trackId, { startTime: 0 });
      
      // Update offsets
      if (track.type === 'gpx') {
        setGPXOffset(0);
      } else if (track.type === 'audio') {
        setAudioOffset(0);
      }
    }
  };

  // Get context menu options based on track type
  const getContextMenuOptions = (trackId: string) => {
    const track = timelineTracks.find((t) => t.id === trackId);
    if (!track) return [];

    const options = [
      {
        label: track.enabled ? 'Ocultar vista previa' : 'Mostrar vista previa',
        icon: track.enabled ? '👁️‍🗨️' : '👁️',
        onClick: () => handleToggleTrack(trackId),
      },
      {
        label: track.locked ? 'Desbloquear' : 'Bloquear',
        icon: track.locked ? '🔓' : '🔒',
        onClick: () => handleLockTrack(trackId),
      },
      {
        label: 'Resetear posición',
        icon: '⏮️',
        onClick: () => handleResetTrackPosition(trackId),
        disabled: track.startTime === 0,
      },
    ];

    // Add video-specific options
    if (track.type === 'video') {
      if (onOpenVideoEditorWithTab) {
        options.push(
          { divider: true } as any,
          {
            label: 'Recortar',
            icon: '✂️',
            onClick: () => onOpenVideoEditorWithTab('trim'),
          },
          {
            label: 'Editar video',
            icon: '🎨',
            onClick: () => onOpenVideoEditorWithTab('transform'),
          }
        );
      } else if (onOpenVideoEditor) {
        options.push(
          { divider: true } as any,
          {
            label: 'Editar video',
            icon: '🎨',
            onClick: onOpenVideoEditor,
          }
        );
      }
    }

    // Add remove option
    options.push(
      { divider: true } as any,
      {
        label: 'Eliminar pista',
        icon: '🗑️',
        onClick: () => handleRemoveTrack(trackId),
        danger: true,
      }
    );

    return options;
  };

  // Zoom controls
  const handleZoomIn = () => {
    setTimelineZoom(Math.min(timelineZoom * 1.5, 500));
  };

  const handleZoomOut = () => {
    setTimelineZoom(Math.max(timelineZoom / 1.5, 20));
  };

  // Track colors
  const getTrackColor = (type: string): string => {
    switch (type) {
      case 'video': return '#6366f1';
      case 'gpx': return '#00ff88';
      case 'audio': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  // Track icons
  const getTrackIcon = (type: string): string => {
    switch (type) {
      case 'video': return '🎥';
      case 'gpx': return '📍';
      case 'audio': return '🎵';
      default: return '📄';
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: `${height}px`,
        background: '#1a1a1a',
        borderTop: '1px solid #333',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Timeline header */}
      <div
        style={{
          height: '40px',
          background: '#222',
          borderBottom: '1px solid #333',
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: '12px',
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>
          Timeline
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          {formatTime(currentTime)}
        </div>
        
        {/* Zoom controls */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button
            onClick={handleZoomOut}
            style={{
              padding: '4px 12px',
              background: '#2a2a2a',
              color: '#fff',
              border: '1px solid #3a3a3a',
              borderRadius: '4px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            -
          </button>
          <div style={{ fontSize: '12px', color: '#888', minWidth: '60px', textAlign: 'center', lineHeight: '28px' }}>
            {Math.round(timelineZoom)}px/s
          </div>
          <button
            onClick={handleZoomIn}
            style={{
              padding: '4px 12px',
              background: '#2a2a2a',
              color: '#fff',
              border: '1px solid #3a3a3a',
              borderRadius: '4px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            +
          </button>
        </div>
      </div>

      {/* Timeline content */}
      <div
        ref={timelineRef}
        onClick={handleTimelineClick}
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'auto',
          background: '#1a1a1a',
          cursor: isDragging ? 'grabbing' : 'default',
        }}
      >
        {/* Timeline ruler */}
        <div
          style={{
            position: 'sticky',
            top: 0,
            left: 0,
            width: `${timelineWidth}px`,
            height: '30px',
            background: '#222',
            borderBottom: '1px solid #333',
            zIndex: 10,
          }}
        >
          {Array.from({ length: Math.ceil(totalDuration / 1000) }).map((_, i) => {
            const time = i * 1000;
            const x = timeToPixels(time, timelineZoom);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${x}px`,
                  top: 0,
                  height: '100%',
                  borderLeft: i % 5 === 0 ? '1px solid #555' : '1px solid #333',
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: '4px',
                }}
              >
                {i % 5 === 0 && (
                  <span style={{ fontSize: '10px', color: '#888' }}>
                    {Math.floor(i / 60)}:{(i % 60).toString().padStart(2, '0')}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Tracks */}
        <div
          style={{
            position: 'relative',
            width: `${timelineWidth}px`,
            minHeight: 'calc(100% - 30px)',
            paddingTop: '8px',
          }}
        >
          {timelineTracks.map((track, index) => {
            const x = timeToPixels(track.startTime, timelineZoom);
            const width = timeToPixels(track.duration, timelineZoom);
            const color = getTrackColor(track.type);

            return (
              <div
                key={track.id}
                onMouseDown={(e) => handleTrackMouseDown(e, track.id)}
                onContextMenu={(e) => handleTrackContextMenu(e, track.id)}
                style={{
                  position: 'absolute',
                  left: `${x}px`,
                  top: `${8 + index * 48}px`,
                  width: `${width}px`,
                  height: '40px',
                  background: track.enabled ? color : '#3a3a3a',
                  border: dragTrackId === track.id ? `2px solid ${color}` : '1px solid #444',
                  borderRadius: '4px',
                  cursor: track.locked ? 'not-allowed' : isDragging ? 'grabbing' : 'grab',
                  opacity: track.enabled ? 1 : 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 8px',
                  gap: '8px',
                  overflow: 'hidden',
                  transition: isDragging ? 'none' : 'left 0.1s ease',
                  userSelect: 'none',
                }}
              >
                <span style={{ fontSize: '16px' }}>{getTrackIcon(track.type)}</span>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {track.name}
                  </div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)' }}>
                    {formatTime(track.duration)}
                  </div>
                </div>
                {track.locked && (
                  <span style={{ fontSize: '12px' }}>🔒</span>
                )}
                {!track.enabled && (
                  <span style={{ fontSize: '12px' }}>👁️‍🗨️</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Playhead */}
        <div
          style={{
            position: 'absolute',
            left: `${timeToPixels(currentTime, timelineZoom)}px`,
            top: 0,
            bottom: 0,
            width: '2px',
            background: '#ff0000',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '-6px',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '8px solid #ff0000',
            }}
          />
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          options={getContextMenuOptions(contextMenu.trackId)}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
};

export default Timeline;
