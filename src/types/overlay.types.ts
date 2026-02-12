/**
 * Types for overlay styling and configuration
 */

export interface OverlayStyle {
  // General settings
  width: number;
  height: number;
  backgroundColor: string; // 'transparent' for alpha
  
  // Component visibility
  components: {
    speedometer: boolean;
    speedText: boolean;
    altitude: boolean;
    distance: boolean;
    time: boolean;
    grade: boolean;
    progressBar: boolean;
    elevationGraph: boolean;
  };

  // Speedometer styling
  speedometer: {
    x: number;
    y: number;
    radius: number;
    arcWidth: number;
    startAngle: number;
    endAngle: number;
    maxSpeed: number;
    color: string;
    backgroundColor: string;
    needleColor: string;
    showTicks: boolean;
    showLabels: boolean;
  };

  // Speed text styling
  speedText: {
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    showUnit: boolean;
    unit: 'km/h' | 'mph';
  };

  // Altitude styling
  altitude: {
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    iconColor: string;
    showIcon: boolean;
  };

  // Distance styling
  distance: {
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    iconColor: string;
    showIcon: boolean;
  };

  // Time styling
  time: {
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
  };

  // Grade styling
  grade: {
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    showArrow: boolean;
  };

  // Progress bar styling
  progressBar: {
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
    backgroundColor: string;
    borderRadius: number;
  };

  // Elevation graph styling
  elevationGraph: {
    x: number;
    y: number;
    width: number;
    height: number;
    lineColor: string;
    fillColor: string;
    backgroundColor: string;
    showGrid: boolean;
    gridColor: string;
  };
}

export interface OverlayPreset {
  id: string;
  name: string;
  description: string;
  style: OverlayStyle;
}
