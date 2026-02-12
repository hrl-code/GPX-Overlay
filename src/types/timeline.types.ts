/**
 * Timeline types for synchronization
 */

export type TrackType = 'video' | 'gpx' | 'audio';

export interface TimelineTrack {
  id: string;
  type: TrackType;
  name: string;
  startTime: number; // milliseconds
  duration: number; // milliseconds
  enabled: boolean;
  locked: boolean;
  color: string;
  filePath?: string;
}

export interface TimelineState {
  tracks: TimelineTrack[];
  currentTime: number; // milliseconds
  duration: number; // Total timeline duration in milliseconds
  zoom: number; // Pixels per second
  isPlaying: boolean;
  playbackSpeed: 1 | 0.5 | 0.25 | 2;
}

export interface TrackClip {
  id: string;
  trackId: string;
  startTime: number;
  duration: number;
  offset: number; // Offset within the source file
  name: string;
}

/**
 * Timeline utilities
 */
export function formatTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const ms = Math.floor((milliseconds % 1000) / 10);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}

export function timeToPixels(milliseconds: number, zoom: number): number {
  return (milliseconds / 1000) * zoom;
}

export function pixelsToTime(pixels: number, zoom: number): number {
  return (pixels / zoom) * 1000;
}

/**
 * Snap to nearest time unit
 */
export function snapToGrid(time: number, gridSize: number = 100): number {
  return Math.round(time / gridSize) * gridSize;
}

/**
 * Calculate total timeline duration from all tracks
 */
export function calculateTimelineDuration(tracks: TimelineTrack[]): number {
  return tracks.reduce((max, track) => {
    const trackEnd = track.startTime + track.duration;
    return Math.max(max, trackEnd);
  }, 0);
}
