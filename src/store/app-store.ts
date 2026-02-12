import { create } from 'zustand';
import type { GPXMetrics } from '@/types/gpx.types';
import type { OverlayStyle } from '@/types/overlay.types';
import { DEFAULT_STYLE } from '@/config/overlay-presets';

/**
 * Application state management using Zustand
 */

interface AppState {
  // GPX data
  gpxFile: { path: string; content: string } | null;
  gpxMetrics: GPXMetrics | null;
  
  // Video data
  videoFile: string | null;
  videoDuration: number | null; // in seconds
  videoFrameRate: number;
  
  // Synchronization
  timeOffset: number; // offset in milliseconds
  
  // Overlay configuration
  overlayStyle: OverlayStyle;
  
  // Playback state
  currentTime: number; // current time in milliseconds
  isPlaying: boolean;
  
  // Export settings
  exportFormat: 'prores' | 'png-sequence';
  exportPath: string | null;
  isExporting: boolean;
  exportProgress: number;
  
  // Actions
  setGPXFile: (file: { path: string; content: string } | null) => void;
  setGPXMetrics: (metrics: GPXMetrics | null) => void;
  setVideoFile: (path: string | null) => void;
  setVideoDuration: (duration: number | null) => void;
  setTimeOffset: (offset: number) => void;
  setOverlayStyle: (style: OverlayStyle) => void;
  updateOverlayStyle: (updates: Partial<OverlayStyle>) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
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
  timeOffset: 0,
  overlayStyle: DEFAULT_STYLE,
  currentTime: 0,
  isPlaying: false,
  exportFormat: 'prores',
  exportPath: null,
  isExporting: false,
  exportProgress: 0,

  // Actions
  setGPXFile: (file) => set({ gpxFile: file }),
  setGPXMetrics: (metrics) => set({ gpxMetrics: metrics }),
  setVideoFile: (path) => set({ videoFile: path }),
  setVideoDuration: (duration) => set({ videoDuration: duration }),
  setTimeOffset: (offset) => set({ timeOffset: offset }),
  setOverlayStyle: (style) => set({ overlayStyle: style }),
  updateOverlayStyle: (updates) =>
    set((state) => ({
      overlayStyle: { ...state.overlayStyle, ...updates },
    })),
  setCurrentTime: (time) => set({ currentTime: time }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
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
      timeOffset: 0,
      currentTime: 0,
      isPlaying: false,
      exportPath: null,
      isExporting: false,
      exportProgress: 0,
    }),
}));
