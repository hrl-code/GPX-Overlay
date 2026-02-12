/**
 * Types for GPX data structure and processed metrics
 */

export interface GPXTrackPoint {
  lat: number;
  lon: number;
  elevation?: number;
  time?: Date;
}

export interface ProcessedPoint {
  // Original data
  lat: number;
  lon: number;
  elevation: number;
  time: Date;
  
  // Calculated metrics
  speed: number; // km/h
  distance: number; // cumulative distance in km
  grade: number; // slope percentage
  
  // Time-based
  timestamp: number; // milliseconds from start
  elapsedTime: number; // seconds from start
}

export interface GPXData {
  name?: string;
  description?: string;
  trackPoints: GPXTrackPoint[];
}

export interface GPXMetrics {
  points: ProcessedPoint[];
  totalDistance: number; // km
  totalTime: number; // seconds
  maxSpeed: number; // km/h
  avgSpeed: number; // km/h
  maxElevation: number; // meters
  minElevation: number; // meters
  totalAscent: number; // meters
  totalDescent: number; // meters
  startTime: Date;
  endTime: Date;
}
