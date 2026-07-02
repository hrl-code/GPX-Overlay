import type { ExportCodec, ExportQuality } from '@/types/export.types';

interface ExportProgressEvent {
  stage: 'frames' | 'encoding';
  progress: number;
}

interface SaveExportOptions {
  codec: ExportCodec;
  defaultName?: string;
}

interface VideoExportArgs {
  frames: string[];
  outputPath: string;
  frameRate: number;
  codec: ExportCodec;
  quality: ExportQuality;
  width: number;
  height: number;
  ffmpegParams: string[];
  videoInputPath?: string;
  videoFilters?: string;
  audioFilters?: string;
  trimParams?: string[];
  volumeLevel?: number;
  muted?: boolean;
}

export interface ElectronAPI {
  openGPXFile: () => Promise<{ filePath: string; content: string } | null>;
  openVideoFile: () => Promise<string | null>;
  openAudioFile: () => Promise<string | null>;
  saveExport: (options: SaveExportOptions) => Promise<string | null>;
  exportVideo: (args: VideoExportArgs) => Promise<{ success: boolean; error?: string }>;
  exportPNGSequence: (args: { frames: string[]; outputDir: string }) => Promise<{ success: boolean; error?: string }>;
  onExportProgress: (callback: (data: ExportProgressEvent) => void) => () => void;
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
