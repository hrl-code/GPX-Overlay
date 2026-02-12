/**
 * Video editing options and transformations
 */

export interface VideoEdits {
  // Trim
  trimStart: number; // milliseconds
  trimEnd: number; // milliseconds
  
  // Crop
  crop: {
    enabled: boolean;
    x: number; // pixels from left
    y: number; // pixels from top
    width: number; // pixels
    height: number; // pixels
  };
  
  // Transformations
  rotation: 0 | 90 | 180 | 270; // degrees
  flipHorizontal: boolean;
  flipVertical: boolean;
  scale: number; // 0.1 to 3.0
  
  // Filters
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  hue: number; // -180 to 180
  blur: number; // 0 to 20
  
  // Speed
  playbackSpeed: number; // 0.25, 0.5, 1.0, 1.5, 2.0, 3.0
  
  // Volume
  volume: number; // 0 to 200 (percentage)
  muted: boolean;
}

export const DEFAULT_VIDEO_EDITS: VideoEdits = {
  trimStart: 0,
  trimEnd: 0,
  crop: {
    enabled: false,
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
  },
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
  scale: 1.0,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
  blur: 0,
  playbackSpeed: 1.0,
  volume: 100,
  muted: false,
};

/**
 * Generate FFmpeg filter string from video edits
 */
export function generateVideoFilters(edits: VideoEdits): string {
  const filters: string[] = [];

  // Crop
  if (edits.crop.enabled) {
    filters.push(`crop=${edits.crop.width}:${edits.crop.height}:${edits.crop.x}:${edits.crop.y}`);
  }

  // Scale
  if (edits.scale !== 1.0) {
    filters.push(`scale=iw*${edits.scale}:ih*${edits.scale}`);
  }

  // Rotation
  if (edits.rotation === 90) {
    filters.push('transpose=1');
  } else if (edits.rotation === 180) {
    filters.push('transpose=1,transpose=1');
  } else if (edits.rotation === 270) {
    filters.push('transpose=2');
  }

  // Flip
  if (edits.flipHorizontal) {
    filters.push('hflip');
  }
  if (edits.flipVertical) {
    filters.push('vflip');
  }

  // Color adjustments
  const colorAdjustments: string[] = [];
  
  if (edits.brightness !== 0) {
    // brightness range: -1 to 1
    const brightness = edits.brightness / 100;
    colorAdjustments.push(`brightness=${brightness}`);
  }
  
  if (edits.contrast !== 0) {
    // contrast range: 0 to 2 (1 is neutral)
    const contrast = 1 + (edits.contrast / 100);
    colorAdjustments.push(`contrast=${contrast}`);
  }
  
  if (edits.saturation !== 0) {
    // saturation range: 0 to 3 (1 is neutral)
    const saturation = 1 + (edits.saturation / 100);
    colorAdjustments.push(`saturation=${saturation}`);
  }
  
  if (colorAdjustments.length > 0) {
    filters.push(`eq=${colorAdjustments.join(':')}`);
  }

  // Hue
  if (edits.hue !== 0) {
    filters.push(`hue=h=${edits.hue}`);
  }

  // Blur
  if (edits.blur > 0) {
    filters.push(`boxblur=${edits.blur}:${edits.blur}`);
  }

  return filters.join(',');
}

/**
 * Generate FFmpeg speed filter
 */
export function generateSpeedFilter(speed: number): { video: string; audio: string } {
  if (speed === 1.0) {
    return { video: '', audio: '' };
  }

  // Video speed (setpts)
  const videoPts = 1 / speed;
  const videoFilter = `setpts=${videoPts}*PTS`;

  // Audio speed (atempo)
  // atempo only supports 0.5 to 2.0, so we need to chain for extreme speeds
  let audioFilter = '';
  let currentSpeed = speed;
  const tempoFilters: string[] = [];

  while (currentSpeed > 2.0) {
    tempoFilters.push('atempo=2.0');
    currentSpeed /= 2.0;
  }
  while (currentSpeed < 0.5) {
    tempoFilters.push('atempo=0.5');
    currentSpeed /= 0.5;
  }
  if (currentSpeed !== 1.0) {
    tempoFilters.push(`atempo=${currentSpeed}`);
  }

  audioFilter = tempoFilters.join(',');

  return { video: videoFilter, audio: audioFilter };
}

/**
 * Calculate actual duration after speed adjustment
 */
export function calculateAdjustedDuration(originalDuration: number, speed: number): number {
  return originalDuration / speed;
}

/**
 * Get FFmpeg trim parameters
 */
export function getTrimParameters(trimStart: number, trimEnd: number): string[] {
  const params: string[] = [];
  
  if (trimStart > 0) {
    params.push('-ss', (trimStart / 1000).toFixed(3));
  }
  
  if (trimEnd > 0) {
    params.push('-to', (trimEnd / 1000).toFixed(3));
  }
  
  return params;
}

/**
 * Get CSS filter string for preview
 */
export function getCSSFilters(edits: VideoEdits): string {
  const filters: string[] = [];

  if (edits.brightness !== 0) {
    const brightness = 100 + edits.brightness;
    filters.push(`brightness(${brightness}%)`);
  }

  if (edits.contrast !== 0) {
    const contrast = 100 + edits.contrast;
    filters.push(`contrast(${contrast}%)`);
  }

  if (edits.saturation !== 0) {
    const saturation = 100 + edits.saturation;
    filters.push(`saturate(${saturation}%)`);
  }

  if (edits.hue !== 0) {
    filters.push(`hue-rotate(${edits.hue}deg)`);
  }

  if (edits.blur > 0) {
    filters.push(`blur(${edits.blur}px)`);
  }

  return filters.join(' ');
}

/**
 * Get CSS transform string for preview
 */
export function getCSSTransform(edits: VideoEdits): string {
  const transforms: string[] = [];

  if (edits.rotation !== 0) {
    transforms.push(`rotate(${edits.rotation}deg)`);
  }

  if (edits.flipHorizontal) {
    transforms.push('scaleX(-1)');
  }

  if (edits.flipVertical) {
    transforms.push('scaleY(-1)');
  }

  if (edits.scale !== 1.0) {
    transforms.push(`scale(${edits.scale})`);
  }

  return transforms.join(' ');
}
