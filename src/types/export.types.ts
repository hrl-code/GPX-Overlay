/**
 * Export format types and configurations
 */

export type ExportCodec = 'prores' | 'h264' | 'h265' | 'png-sequence';

export type ExportQuality = 'maximum' | 'high' | 'balanced' | 'small';

export interface ExportConfig {
  codec: ExportCodec;
  quality: ExportQuality;
  resolution?: {
    width: number;
    height: number;
  };
  frameRate: number;
}

export interface CodecOption {
  id: ExportCodec;
  name: string;
  description: string;
  extension: string;
  hasAlpha: boolean;
  supportsQuality: boolean;
  estimatedSizeMultiplier: number; // Multiplier relative to PNG sequence
}

export interface QualityOption {
  id: ExportQuality;
  name: string;
  description: string;
  bitrate?: string; // For H.264/H.265
  crf?: number; // Constant Rate Factor for H.264/H.265
  proresProfile?: string; // For ProRes
}

/**
 * Available codec options
 */
export const CODEC_OPTIONS: CodecOption[] = [
  {
    id: 'prores',
    name: 'Apple ProRes 4444',
    description: 'Calidad máxima con transparencia, ideal para edición profesional',
    extension: 'mov',
    hasAlpha: true,
    supportsQuality: true,
    estimatedSizeMultiplier: 1.0, // Base reference (largest)
  },
  {
    id: 'h264',
    name: 'H.264 (MP4)',
    description: 'Muy comprimido con transparencia, compatible universalmente',
    extension: 'mp4',
    hasAlpha: true,
    supportsQuality: true,
    estimatedSizeMultiplier: 0.05, // ~95% smaller than ProRes
  },
  {
    id: 'h265',
    name: 'H.265/HEVC (MP4)',
    description: 'Máxima compresión con transparencia, requiere hardware moderno',
    extension: 'mp4',
    hasAlpha: true,
    supportsQuality: true,
    estimatedSizeMultiplier: 0.03, // ~97% smaller than ProRes
  },
  {
    id: 'png-sequence',
    name: 'Secuencia PNG',
    description: 'Frames individuales sin pérdida, máxima compatibilidad',
    extension: 'png',
    hasAlpha: true,
    supportsQuality: false,
    estimatedSizeMultiplier: 0.15, // ~85% smaller than ProRes
  },
];

/**
 * Quality presets for each codec
 */
export const QUALITY_OPTIONS: Record<ExportCodec, QualityOption[]> = {
  prores: [
    {
      id: 'maximum',
      name: 'Calidad Máxima',
      description: 'ProRes 4444 XQ - Sin pérdida visible (~1.4TB/hora)',
      proresProfile: '4444xq',
    },
    {
      id: 'high',
      name: 'Calidad Alta',
      description: 'ProRes 4444 - Excelente calidad (~800GB/hora)',
      proresProfile: '4444',
    },
    {
      id: 'balanced',
      name: 'Equilibrado',
      description: 'ProRes 422 HQ - Buena calidad (~400GB/hora)',
      proresProfile: '422hq',
    },
    {
      id: 'small',
      name: 'Tamaño Reducido',
      description: 'ProRes 422 - Calidad aceptable (~200GB/hora)',
      proresProfile: '422',
    },
  ],
  h264: [
    {
      id: 'maximum',
      name: 'Calidad Máxima',
      description: 'CRF 15 - Casi sin pérdida (~50GB/hora)',
      crf: 15,
      bitrate: '50M',
    },
    {
      id: 'high',
      name: 'Calidad Alta',
      description: 'CRF 18 - Excelente calidad (~25GB/hora)',
      crf: 18,
      bitrate: '25M',
    },
    {
      id: 'balanced',
      name: 'Equilibrado',
      description: 'CRF 23 - Buena calidad (~10GB/hora)',
      crf: 23,
      bitrate: '10M',
    },
    {
      id: 'small',
      name: 'Tamaño Reducido',
      description: 'CRF 28 - Calidad aceptable (~5GB/hora)',
      crf: 28,
      bitrate: '5M',
    },
  ],
  h265: [
    {
      id: 'maximum',
      name: 'Calidad Máxima',
      description: 'CRF 15 - Casi sin pérdida (~30GB/hora)',
      crf: 15,
      bitrate: '30M',
    },
    {
      id: 'high',
      name: 'Calidad Alta',
      description: 'CRF 20 - Excelente calidad (~15GB/hora)',
      crf: 20,
      bitrate: '15M',
    },
    {
      id: 'balanced',
      name: 'Equilibrado',
      description: 'CRF 25 - Buena calidad (~7GB/hora)',
      crf: 25,
      bitrate: '7M',
    },
    {
      id: 'small',
      name: 'Tamaño Reducido',
      description: 'CRF 30 - Calidad aceptable (~3GB/hora)',
      crf: 30,
      bitrate: '3M',
    },
  ],
  'png-sequence': [
    {
      id: 'maximum',
      name: 'Sin pérdida',
      description: 'PNG sin compresión (~200GB/hora)',
    },
  ],
};

/**
 * Get FFmpeg encoding parameters for a given configuration
 */
export function getFFmpegParams(config: ExportConfig): string[] {
  const { codec, quality } = config;
  const qualityOption = QUALITY_OPTIONS[codec].find((q) => q.id === quality);
  
  if (!qualityOption) {
    throw new Error(`Invalid quality option: ${quality} for codec: ${codec}`);
  }

  switch (codec) {
    case 'prores':
      return [
        '-c:v',
        'prores_ks',
        '-profile:v',
        qualityOption.proresProfile === '4444xq' ? '5' :
        qualityOption.proresProfile === '4444' ? '4' :
        qualityOption.proresProfile === '422hq' ? '3' : '2',
        '-pix_fmt',
        'yuva444p10le', // 10-bit with alpha
        '-alpha_bits',
        '16',
      ];

    case 'h264':
      return [
        '-c:v',
        'libx264',
        '-crf',
        qualityOption.crf?.toString() || '18',
        '-preset',
        'slow', // Better compression
        '-pix_fmt',
        'yuva420p', // YUV with alpha
        '-movflags',
        '+faststart',
      ];

    case 'h265':
      return [
        '-c:v',
        'libx265',
        '-crf',
        qualityOption.crf?.toString() || '20',
        '-preset',
        'slow',
        '-pix_fmt',
        'yuva420p10le', // 10-bit with alpha
        '-tag:v',
        'hvc1', // Better compatibility
        '-movflags',
        '+faststart',
      ];

    default:
      throw new Error(`Unsupported codec: ${codec}`);
  }
}

/**
 * Estimate file size for a given configuration
 */
export function estimateFileSize(
  config: ExportConfig,
  durationSeconds: number,
  width: number,
  height: number
): string {
  const codec = CODEC_OPTIONS.find((c) => c.id === config.codec);
  if (!codec) return 'Unknown';

  // Base calculation: PNG sequence size
  // Rough estimate: width * height * 4 bytes (RGBA) per frame
  const pixelCount = width * height;
  const bytesPerFrame = pixelCount * 4;
  const totalFrames = durationSeconds * config.frameRate;
  const pngSequenceSize = bytesPerFrame * totalFrames;

  // Apply codec multiplier
  let estimatedSize = pngSequenceSize * codec.estimatedSizeMultiplier;

  // Apply quality multiplier
  const qualityMultipliers: Record<ExportQuality, number> = {
    maximum: 1.0,
    high: 0.6,
    balanced: 0.3,
    small: 0.15,
  };

  if (codec.supportsQuality) {
    estimatedSize *= qualityMultipliers[config.quality] || 1.0;
  }

  // Format output
  const gb = estimatedSize / (1024 * 1024 * 1024);
  const mb = estimatedSize / (1024 * 1024);

  if (gb >= 1) {
    return `~${gb.toFixed(1)} GB`;
  } else {
    return `~${mb.toFixed(0)} MB`;
  }
}
