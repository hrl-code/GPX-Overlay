import { ipcMain } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import ffmpeg from 'fluent-ffmpeg';

/**
 * Export IPC handlers for renderer process
 */
export function setupExportHandlers() {
  // Export video with specified codec and quality
  ipcMain.handle('export:video', async (_event, args: {
    frames: string[]; // Base64 encoded frames
    outputPath: string;
    frameRate: number;
    codec: string;
    quality: string;
    width: number;
    height: number;
    ffmpegParams: string[];
    videoInputPath?: string; // Optional input video to composite with
    videoFilters?: string; // FFmpeg video filter string
    audioFilters?: string; // FFmpeg audio filter string
    trimParams?: string[]; // Trim parameters [-ss, start, -to, end]
    volumeLevel?: number; // Volume percentage (0-200)
    muted?: boolean;
  }) => {
    try {
      console.log('Export video requested:', {
        outputPath: args.outputPath,
        codec: args.codec,
        quality: args.quality,
        frames: args.frames.length,
        hasVideo: !!args.videoInputPath,
      });

      // Create temporary directory for frames
      const tempDir = path.join(os.tmpdir(), `gpx-overlay-${Date.now()}`);
      fs.mkdirSync(tempDir, { recursive: true });

      try {
        // Save all frames as temporary PNG files
        _event.sender.send('export:progress', { stage: 'frames', progress: 0 });
        
        for (let i = 0; i < args.frames.length; i++) {
          const filename = `frame_${i.toString().padStart(6, '0')}.png`;
          const filepath = path.join(tempDir, filename);
          const base64Data = args.frames[i].replace(/^data:image\/png;base64,/, '');
          const buffer = Buffer.from(base64Data, 'base64');
          fs.writeFileSync(filepath, buffer);
          
          _event.sender.send('export:progress', { 
            stage: 'frames', 
            progress: (i + 1) / args.frames.length 
          });
        }

        // Use FFmpeg to encode video
        _event.sender.send('export:progress', { stage: 'encoding', progress: 0 });

        await new Promise<void>((resolve, reject) => {
          const overlayPattern = path.join(tempDir, 'frame_%06d.png');
          
          let command: any;
          
          if (args.videoInputPath) {
            // Composite overlay on top of video
            command = ffmpeg();
            
            // Add trim parameters if provided
            if (args.trimParams && args.trimParams.length > 0) {
              command.input(args.videoInputPath)
                .inputOptions(args.trimParams);
            } else {
              command.input(args.videoInputPath);
            }
            
            // Add overlay input
            command
              .input(overlayPattern)
              .inputOptions([
                '-framerate', args.frameRate.toString(),
                '-f', 'image2',
              ]);

            // Build filter complex
            const filters: string[] = [];
            
            // Apply video edits to input video
            if (args.videoFilters) {
              filters.push(`[0:v]${args.videoFilters}[v]`);
              filters.push('[v][1:v]overlay=0:0[outv]');
            } else {
              filters.push('[0:v][1:v]overlay=0:0[outv]');
            }
            
            // Apply audio filters if present
            if (args.audioFilters) {
              filters.push(`[0:a]${args.audioFilters}[outa]`);
            }
            
            command.complexFilter(filters.join(';'));
            
            // Map output streams
            command.outputOptions(['-map', '[outv]']);
            
            if (args.audioFilters) {
              command.outputOptions(['-map', '[outa]']);
            } else if (!args.muted) {
              // Keep original audio if not muted
              command.outputOptions(['-map', '0:a?']);
            }
            
            // Apply volume if specified
            if (args.volumeLevel !== undefined && args.volumeLevel !== 100 && !args.muted) {
              const volume = args.volumeLevel / 100;
              command.audioFilters([`volume=${volume}`]);
            }
            
          } else {
            // No video input - just encode overlay frames
            command = ffmpeg()
              .input(overlayPattern)
              .inputOptions([
                '-framerate', args.frameRate.toString(),
                '-f', 'image2',
              ]);
          }
          
          // Add output options
          command.outputOptions([
            '-r', args.frameRate.toString(),
            ...args.ffmpegParams,
          ])
          .output(args.outputPath);

          command
            .on('start', (commandLine: string) => {
              console.log('FFmpeg command:', commandLine);
            })
            .on('progress', (progress: any) => {
              if (progress.percent) {
                _event.sender.send('export:progress', { 
                  stage: 'encoding', 
                  progress: progress.percent / 100 
                });
              }
            })
            .on('end', () => {
              console.log('Export completed successfully');
              resolve();
            })
            .on('error', (err: Error) => {
              console.error('FFmpeg error:', err);
              reject(err);
            })
            .run();
        });

        return { success: true };
      } finally {
        // Clean up temporary files
        try {
          fs.rmSync(tempDir, { recursive: true, force: true });
        } catch (err) {
          console.warn('Failed to clean up temp directory:', err);
        }
      }
    } catch (error: any) {
      console.error('Export error:', error);
      return { success: false, error: error.message };
    }
  });

  // Export as PNG sequence
  ipcMain.handle('export:png-sequence', async (_event, args: {
    frames: string[];
    outputDir: string;
  }) => {
    try {
      // Create output directory
      if (!fs.existsSync(args.outputDir)) {
        fs.mkdirSync(args.outputDir, { recursive: true });
      }

      // Save each frame
      for (let i = 0; i < args.frames.length; i++) {
        const filename = `overlay_${i.toString().padStart(6, '0')}.png`;
        const filepath = path.join(args.outputDir, filename);
        const base64Data = args.frames[i].replace(/^data:image\/png;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        fs.writeFileSync(filepath, buffer);
        
        _event.sender.send('export:progress', (i + 1) / args.frames.length);
      }

      return { success: true };
    } catch (error: any) {
      console.error('Export error:', error);
      return { success: false, error: error.message };
    }
  });
}
