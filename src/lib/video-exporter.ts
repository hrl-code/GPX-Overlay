import ffmpeg from 'fluent-ffmpeg';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Video Exporter
 * 
 * Handles exporting overlay frames as:
 * - ProRes 4444 video with alpha channel
 * - PNG sequence
 */
export class VideoExporter {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(os.tmpdir(), 'gpx-overlay-export');
  }

  /**
   * Export frames as ProRes 4444 with alpha channel
   * @param frames Array of frame blobs
   * @param outputPath Output file path
   * @param frameRate Frame rate for video
   * @param onProgress Progress callback (0-1)
   */
  async exportAsProRes(
    frames: Blob[],
    outputPath: string,
    frameRate: number = 30,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    // Create temp directory
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }

    try {
      // Save frames as PNG files
      const framePaths: string[] = [];
      
      for (let i = 0; i < frames.length; i++) {
        const framePath = path.join(this.tempDir, `frame_${i.toString().padStart(6, '0')}.png`);
        const buffer = Buffer.from(await frames[i].arrayBuffer());
        fs.writeFileSync(framePath, buffer);
        framePaths.push(framePath);
        
        if (onProgress) {
          onProgress((i / frames.length) * 0.5); // First 50% is saving frames
        }
      }

      // Create video from frames using FFmpeg
      await this.createProResVideo(framePaths[0], outputPath, frameRate);
      
      if (onProgress) {
        onProgress(1);
      }

    } finally {
      // Cleanup temp files
      this.cleanup();
    }
  }

  /**
   * Export frames as PNG sequence
   * @param frames Array of frame blobs
   * @param outputDir Output directory path
   * @param onProgress Progress callback (0-1)
   */
  async exportAsPNGSequence(
    frames: Blob[],
    outputDir: string,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    // Create output directory
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save each frame
    for (let i = 0; i < frames.length; i++) {
      const filename = `overlay_${i.toString().padStart(6, '0')}.png`;
      const filepath = path.join(outputDir, filename);
      const buffer = Buffer.from(await frames[i].arrayBuffer());
      fs.writeFileSync(filepath, buffer);
      
      if (onProgress) {
        onProgress((i + 1) / frames.length);
      }
    }
  }

  /**
   * Create ProRes 4444 video from frame sequence
   */
  private createProResVideo(
    framePattern: string,
    outputPath: string,
    frameRate: number
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      // Extract directory and pattern
      const frameDir = path.dirname(framePattern);
      const pattern = path.join(frameDir, 'frame_%06d.png');

      ffmpeg()
        .input(pattern)
        .inputOptions([
          '-framerate', frameRate.toString(),
          '-start_number', '0',
        ])
        .outputOptions([
          '-c:v', 'prores_ks',
          '-profile:v', '4444', // ProRes 4444 with alpha
          '-pix_fmt', 'yuva444p10le',
          '-vendor', 'apl0',
          '-bits_per_mb', '8000',
        ])
        .output(outputPath)
        .on('end', () => {
          console.log('ProRes export completed');
          resolve();
        })
        .on('error', (err) => {
          console.error('FFmpeg error:', err);
          reject(err);
        })
        .on('progress', (progress) => {
          console.log(`Processing: ${progress.percent}% done`);
        })
        .run();
    });
  }

  /**
   * Cleanup temporary files
   */
  private cleanup(): void {
    if (fs.existsSync(this.tempDir)) {
      const files = fs.readdirSync(this.tempDir);
      files.forEach(file => {
        fs.unlinkSync(path.join(this.tempDir, file));
      });
      fs.rmdirSync(this.tempDir);
    }
  }
}
