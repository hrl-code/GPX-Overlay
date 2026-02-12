/**
 * Utilities for GPS calculations and data processing
 */

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 * @param lat1 Latitude of first point in degrees
 * @param lon1 Longitude of first point in degrees
 * @param lat2 Latitude of second point in degrees
 * @param lon2 Longitude of second point in degrees
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate speed between two points
 * @param distance Distance in km
 * @param timeDiff Time difference in seconds
 * @returns Speed in km/h
 */
export function calculateSpeed(distance: number, timeDiff: number): number {
  if (timeDiff <= 0) return 0;
  return (distance / timeDiff) * 3600; // Convert to km/h
}

/**
 * Calculate grade/slope between two points
 * @param elevationDiff Elevation difference in meters
 * @param distance Horizontal distance in kilometers
 * @returns Grade as percentage
 */
export function calculateGrade(elevationDiff: number, distance: number): number {
  if (distance <= 0) return 0;
  // Convert distance to meters and calculate percentage
  return (elevationDiff / (distance * 1000)) * 100;
}

/**
 * Smooth data using moving average
 * @param values Array of values to smooth
 * @param windowSize Size of moving average window
 * @returns Smoothed array
 */
export function movingAverage(values: number[], windowSize: number = 5): number[] {
  const result: number[] = [];
  
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - Math.floor(windowSize / 2));
    const end = Math.min(values.length, i + Math.ceil(windowSize / 2));
    const window = values.slice(start, end);
    const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
    result.push(avg);
  }
  
  return result;
}

/**
 * Interpolate value at a specific time between two points
 * @param time Target time
 * @param time1 Time of first point
 * @param time2 Time of second point
 * @param value1 Value at first point
 * @param value2 Value at second point
 * @returns Interpolated value
 */
export function interpolate(
  time: number,
  time1: number,
  time2: number,
  value1: number,
  value2: number
): number {
  if (time2 === time1) return value1;
  const ratio = (time - time1) / (time2 - time1);
  return value1 + ratio * (value2 - value1);
}

/**
 * Format time in seconds to HH:MM:SS
 */
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format distance in km with appropriate precision
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(2)}km`;
}

/**
 * Format speed with appropriate unit
 */
export function formatSpeed(kmh: number): string {
  return `${Math.round(kmh)}`;
}

/**
 * Format elevation
 */
export function formatElevation(meters: number): string {
  return `${Math.round(meters)}m`;
}
