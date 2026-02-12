import type { OverlayStyle } from '@/types/overlay.types';

/**
 * Professional overlay style presets
 * Multiple design options: Digital, Bar, Analog, Simple
 */

// ============================================
// ANALOG STYLE - Forza Horizon 5 inspired
// ============================================
export const ANALOG_STYLE: OverlayStyle = {
  width: 1920,
  height: 1080,
  backgroundColor: 'transparent',

  components: {
    speedometer: true,
    speedText: true,
    altitude: true,
    distance: true,
    time: true,
    grade: true,
    progressBar: true,
    elevationGraph: false,
  },

  // Forza Horizon 5 circular speedometer - bottom right
  speedometer: {
    x: 1700,
    y: 900,
    radius: 110,
    arcWidth: 3,
    startAngle: -140,
    endAngle: 140,
    maxSpeed: 200,
    color: '#00ff88',
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
    needleColor: '#ffffff',
    showTicks: true,
    showLabels: true,
  },

  // Large italic speed number in center
  speedText: {
    x: 1700,
    y: 920,
    fontSize: 68,
    fontFamily: 'Arial Black, Arial, sans-serif',
    color: '#ffffff',
    showUnit: true,
    unit: 'km/h',
  },

  // Metric panel - top right corner
  altitude: {
    x: 1820,
    y: 80,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#00ff88',
    showIcon: true,
  },

  distance: {
    x: 1820,
    y: 180,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#ffb300',
    showIcon: true,
  },

  time: {
    x: 1820,
    y: 280,
    fontSize: 34,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
  },

  grade: {
    x: 1820,
    y: 380,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    showArrow: true,
  },

  progressBar: {
    x: 0,
    y: 1070,
    width: 1920,
    height: 10,
    color: '#00ff88',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 0,
  },

  elevationGraph: {
    x: 100,
    y: 50,
    width: 500,
    height: 150,
    lineColor: '#00ff88',
    fillColor: 'rgba(0, 255, 136, 0.2)',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    showGrid: true,
    gridColor: 'rgba(255, 255, 255, 0.1)',
  },
};

// ============================================
// DIGITAL STYLE - Clean digital display
// ============================================
export const DIGITAL_STYLE: OverlayStyle = {
  width: 1920,
  height: 1080,
  backgroundColor: 'transparent',

  components: {
    speedometer: false,
    speedText: true,
    altitude: true,
    distance: true,
    time: true,
    grade: true,
    progressBar: true,
    elevationGraph: false,
  },

  speedometer: {
    x: 1700,
    y: 900,
    radius: 110,
    arcWidth: 3,
    startAngle: -140,
    endAngle: 140,
    maxSpeed: 200,
    color: '#00d9ff',
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
    needleColor: '#ffffff',
    showTicks: true,
    showLabels: true,
  },

  // Large digital speed - bottom left corner
  speedText: {
    x: 200,
    y: 950,
    fontSize: 120,
    fontFamily: 'Arial Black, Arial, sans-serif',
    color: '#00d9ff',
    showUnit: true,
    unit: 'km/h',
  },

  altitude: {
    x: 1820,
    y: 80,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#00d9ff',
    showIcon: true,
  },

  distance: {
    x: 1820,
    y: 180,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#ffb300',
    showIcon: true,
  },

  time: {
    x: 1820,
    y: 280,
    fontSize: 34,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
  },

  grade: {
    x: 1820,
    y: 380,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    showArrow: true,
  },

  progressBar: {
    x: 0,
    y: 1070,
    width: 1920,
    height: 10,
    color: '#00d9ff',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 0,
  },

  elevationGraph: {
    x: 100,
    y: 50,
    width: 500,
    height: 150,
    lineColor: '#00d9ff',
    fillColor: 'rgba(0, 217, 255, 0.2)',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    showGrid: true,
    gridColor: 'rgba(255, 255, 255, 0.1)',
  },
};

// ============================================
// BAR STYLE - Horizontal speed bar
// ============================================
export const BAR_STYLE: OverlayStyle = {
  width: 1920,
  height: 1080,
  backgroundColor: 'transparent',

  components: {
    speedometer: true, // Will render as horizontal bar
    speedText: true,
    altitude: true,
    distance: true,
    time: true,
    grade: true,
    progressBar: true,
    elevationGraph: false,
  },

  // Horizontal bar configuration (using speedometer config)
  speedometer: {
    x: 100,
    y: 950,
    radius: 400, // Width of bar
    arcWidth: 40, // Height of bar
    startAngle: 0,
    endAngle: 100, // Used as percentage for bar
    maxSpeed: 200,
    color: '#ff6b35',
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
    needleColor: '#ffffff',
    showTicks: true,
    showLabels: true,
  },

  // Speed number next to bar
  speedText: {
    x: 550,
    y: 950,
    fontSize: 72,
    fontFamily: 'Arial Black, Arial, sans-serif',
    color: '#ffffff',
    showUnit: true,
    unit: 'km/h',
  },

  altitude: {
    x: 1820,
    y: 80,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#ff6b35',
    showIcon: true,
  },

  distance: {
    x: 1820,
    y: 180,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#ffb300',
    showIcon: true,
  },

  time: {
    x: 1820,
    y: 280,
    fontSize: 34,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
  },

  grade: {
    x: 1820,
    y: 380,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    showArrow: true,
  },

  progressBar: {
    x: 0,
    y: 1070,
    width: 1920,
    height: 10,
    color: '#ff6b35',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 0,
  },

  elevationGraph: {
    x: 100,
    y: 50,
    width: 500,
    height: 150,
    lineColor: '#ff6b35',
    fillColor: 'rgba(255, 107, 53, 0.2)',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    showGrid: true,
    gridColor: 'rgba(255, 255, 255, 0.1)',
  },
};

// ============================================
// SIMPLE STYLE - Minimal overlay
// ============================================
export const SIMPLE_STYLE: OverlayStyle = {
  width: 1920,
  height: 1080,
  backgroundColor: 'transparent',

  components: {
    speedometer: false,
    speedText: true,
    altitude: false,
    distance: false,
    time: false,
    grade: false,
    progressBar: true,
    elevationGraph: false,
  },

  speedometer: {
    x: 1700,
    y: 900,
    radius: 110,
    arcWidth: 3,
    startAngle: -140,
    endAngle: 140,
    maxSpeed: 200,
    color: '#ffffff',
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
    needleColor: '#ffffff',
    showTicks: false,
    showLabels: false,
  },

  // Large centered speed
  speedText: {
    x: 960,
    y: 150,
    fontSize: 110,
    fontFamily: 'Arial Black, Arial, sans-serif',
    color: '#ffffff',
    showUnit: true,
    unit: 'km/h',
  },

  altitude: {
    x: 1820,
    y: 80,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#ffffff',
    showIcon: false,
  },

  distance: {
    x: 1820,
    y: 180,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    iconColor: '#ffffff',
    showIcon: false,
  },

  time: {
    x: 1820,
    y: 280,
    fontSize: 34,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
  },

  grade: {
    x: 1820,
    y: 380,
    fontSize: 38,
    fontFamily: 'Arial, sans-serif',
    color: '#ffffff',
    showArrow: false,
  },

  progressBar: {
    x: 0,
    y: 1070,
    width: 1920,
    height: 10,
    color: '#ffffff',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 0,
  },

  elevationGraph: {
    x: 100,
    y: 50,
    width: 500,
    height: 150,
    lineColor: '#ffffff',
    fillColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    showGrid: true,
    gridColor: 'rgba(255, 255, 255, 0.1)',
  },
};

// ============================================
// Legacy exports for compatibility
// ============================================
export const DEFAULT_STYLE = ANALOG_STYLE;
export const MINIMAL_STYLE = SIMPLE_STYLE;

// Racing style - Forza inspired with all metrics
export const COMPLETE_STYLE: OverlayStyle = {
  ...ANALOG_STYLE,
  components: {
    speedometer: true,
    speedText: true,
    altitude: true,
    distance: true,
    time: true,
    grade: true,
    progressBar: true,
    elevationGraph: true,
  },
  
  // Larger speedometer for racing
  speedometer: {
    x: 1650,
    y: 880,
    radius: 130,
    arcWidth: 4,
    startAngle: -140,
    endAngle: 140,
    maxSpeed: 240,
    color: '#ff3366',
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
    needleColor: '#ffffff',
    showTicks: true,
    showLabels: true,
  },

  speedText: {
    x: 1650,
    y: 905,
    fontSize: 80,
    fontFamily: 'Arial Black, Arial, sans-serif',
    color: '#ffffff',
    showUnit: true,
    unit: 'km/h',
  },

  // Elevation graph on top left
  elevationGraph: {
    x: 100,
    y: 50,
    width: 600,
    height: 180,
    lineColor: '#ff3366',
    fillColor: 'rgba(255, 51, 102, 0.25)',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    showGrid: true,
    gridColor: 'rgba(255, 255, 255, 0.15)',
  },
};
