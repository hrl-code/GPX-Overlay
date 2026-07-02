import { create } from 'zustand';
import type { GPXMetrics } from '@/types/gpx.types';
import type { OverlayStyle } from '@/types/overlay.types';
import type { ExportCodec, ExportQuality } from '@/types/export.types';
import type { TimelineTrack } from '@/types/timeline.types';
import type { VideoEdits } from '@/types/video-edits.types';
import { DEFAULT_STYLE } from '@/config/overlay-presets';
import { DEFAULT_VIDEO_EDITS } from '@/types/video-edits.types';

/**
 * Application state management using Zustand
 */

interface AppState {
  // GPX data
  gpxFile: { path: string; content: string } | null;
  gpxMetrics: GPXMetrics | null;
  
  // Video data
  videoFile: string | null;
  videoDuration: number | null; // in milliseconds
  videoFrameRate: number;
  videoEdits: VideoEdits;
  
  // Audio data
  audioFile: string | null;
  audioDuration: number | null; // in milliseconds
  
  // Timeline
  timelineTracks: TimelineTrack[];
  timelineZoom: number; // pixels per second
  
  // Synchronization
  timeOffset: number; // offset in milliseconds
  gpxOffset: number; // GPX offset in milliseconds
  audioOffset: number; // Audio offset in milliseconds
  
  // Overlay configuration
  overlayStyle: OverlayStyle;
  
  // Playback state
  currentTime: number; // current time in milliseconds
  isPlaying: boolean;
  
  // Export settings
  exportCodec: ExportCodec;
  exportQuality: ExportQuality;
  exportFormat: 'prores' | 'png-sequence'; // Legacy compatibility
  exportPath: string | null;
  isExporting: boolean;
  exportProgress: number;
  
  // Actions
  setGPXFile: (file: { path: string; content: string } | null) => void;
  setGPXMetrics: (metrics: GPXMetrics | null) => void;
  setVideoFile: (path: string | null) => void;
  setVideoDuration: (duration: number | null) => void;
  setVideoEdits: (edits: VideoEdits) => void;
  updateVideoEdits: (updates: Partial<VideoEdits>) => void;
  resetVideoEdits: () => void;
  setAudioFile: (path: string | null) => void;
  setAudioDuration: (duration: number | null) => void;
  setTimelineZoom: (zoom: number) => void;
  addTimelineTrack: (track: TimelineTrack) => void;
  updateTimelineTrack: (trackId: string, updates: Partial<TimelineTrack>) => void;
  removeTimelineTrack: (trackId: string) => void;
  setTimeOffset: (offset: number) => void;
  setGPXOffset: (offset: number) => void;
  setAudioOffset: (offset: number) => void;
  setOverlayStyle: (style: OverlayStyle) => void;
  updateOverlayStyle: (updates: Partial<OverlayStyle>) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setExportCodec: (codec: ExportCodec) => void;
  setExportQuality: (quality: ExportQuality) => void;
  setExportFormat: (format: 'prores' | 'png-sequence') => void;
  setExportPath: (path: string | null) => void;
  setIsExporting: (exporting: boolean) => void;
  setExportProgress: (progress: number) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  gpxFile: null,
  gpxMetrics: null,
  videoFile: null,
  videoDuration: null,
  videoFrameRate: 30,
  videoEdits: DEFAULT_VIDEO_EDITS,
  audioFile: null,
  audioDuration: null,
  timelineTracks: [],
  timelineZoom: 100, // 100 pixels per second
  timeOffset: 0,
  gpxOffset: 0,
  audioOffset: 0,
  overlayStyle: DEFAULT_STYLE,
  currentTime: 0,
  isPlaying: false,
  exportCodec: 'h264',
  exportQuality: 'balanced',
  exportFormat: 'prores', // Legacy
  exportPath: null,
  isExporting: false,
  exportProgress: 0,

  // Actions
  setGPXFile: (file) => set({ gpxFile: file }),
  setGPXMetrics: (metrics) => set({ gpxMetrics: metrics }),
  setVideoFile: (path) => set({ videoFile: path }),
  setVideoDuration: (duration) => set({ videoDuration: duration }),
  setVideoEdits: (edits) => set({ videoEdits: edits }),
  updateVideoEdits: (updates) =>
    set((state) => ({
      videoEdits: { ...state.videoEdits, ...updates },
    })),
  resetVideoEdits: () => set({ videoEdits: DEFAULT_VIDEO_EDITS }),
  setAudioFile: (path) => set({ audioFile: path }),
  setAudioDuration: (duration) => set({ audioDuration: duration }),
  setTimelineZoom: (zoom) => set({ timelineZoom: zoom }),
  addTimelineTrack: (track) =>
    set((state) => ({
      timelineTracks: [...state.timelineTracks, track],
    })),
  updateTimelineTrack: (trackId, updates) =>
    set((state) => ({
      timelineTracks: state.timelineTracks.map((track) =>
        track.id === trackId ? { ...track, ...updates } : track
      ),
    })),
  removeTimelineTrack: (trackId) =>
    set((state) => ({
      timelineTracks: state.timelineTracks.filter((track) => track.id !== trackId),
    })),
  setTimeOffset: (offset) => set({ timeOffset: offset }),
  setGPXOffset: (offset) => set({ gpxOffset: offset }),
  setAudioOffset: (offset) => set({ audioOffset: offset }),
  setOverlayStyle: (style) => set({ overlayStyle: style }),
  updateOverlayStyle: (updates) =>
    set((state) => ({
      overlayStyle: { ...state.overlayStyle, ...updates },
    })),
  setCurrentTime: (time) => set({ currentTime: time }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setExportCodec: (codec) => set({ exportCodec: codec }),
  setExportQuality: (quality) => set({ exportQuality: quality }),
  setExportFormat: (format) => set({ exportFormat: format }),
  setExportPath: (path) => set({ exportPath: path }),
  setIsExporting: (exporting) => set({ isExporting: exporting }),
  setExportProgress: (progress) => set({ exportProgress: progress }),
  reset: () =>
    set({
      gpxFile: null,
      gpxMetrics: null,
      videoFile: null,
      videoDuration: null,
      audioFile: null,
      audioDuration: null,
      timelineTracks: [],
      timeOffset: 0,
      gpxOffset: 0,
      audioOffset: 0,
      currentTime: 0,
      isPlaying: false,
      exportPath: null,
      isExporting: false,
      exportProgress: 0,
    }),
}));
