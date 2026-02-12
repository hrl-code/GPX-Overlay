import type { GPXData, GPXTrackPoint, GPXMetrics, ProcessedPoint } from '@/types/gpx.types';
import {
  calculateDistance,
  calculateSpeed,
  calculateGrade,
  movingAverage,
} from './gps-utils';

/**
 * GPX Parser and Data Processor
 * 
 * Works in both browser and Node.js environments
 */
export class GPXParser {
  /**
   * Parse GPX file content
   * @param xmlContent GPX file content as string
   * @returns Promise with parsed GPX data
   */
  async parse(xmlContent: string): Promise<GPXData> {
    // Use browser's DOMParser if available, otherwise fallback to xml2js
    if (typeof window !== 'undefined' && window.DOMParser) {
      return this.parseBrowser(xmlContent);
    } else {
      return this.parseNode(xmlContent);
    }
  }

  /**
   * Parse GPX using browser's DOMParser
   */
  private parseBrowser(xmlContent: string): GPXData {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

    // Check for parsing errors
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      throw new Error('Invalid GPX XML: ' + parserError.textContent);
    }

    const trackPoints: GPXTrackPoint[] = [];

    // Extract metadata
    const metadataNode = xmlDoc.querySelector('metadata');
    const name = metadataNode?.querySelector('name')?.textContent || undefined;
    const description = metadataNode?.querySelector('desc')?.textContent || undefined;

    // Extract track points
    const trkptNodes = xmlDoc.querySelectorAll('trkpt');

    trkptNodes.forEach((trkpt) => {
      const lat = parseFloat(trkpt.getAttribute('lat') || '0');
      const lon = parseFloat(trkpt.getAttribute('lon') || '0');

      if (isNaN(lat) || isNaN(lon)) {
        return; // Skip invalid points
      }

      const eleNode = trkpt.querySelector('ele');
      const timeNode = trkpt.querySelector('time');

      const trackPoint: GPXTrackPoint = {
        lat,
        lon,
        elevation: eleNode ? parseFloat(eleNode.textContent || '0') : undefined,
        time: timeNode ? new Date(timeNode.textContent || '') : undefined,
      };

      trackPoints.push(trackPoint);
    });

    if (trackPoints.length === 0) {
      throw new Error('No valid track points found in GPX file');
    }

    return {
      name,
      description,
      trackPoints,
    };
  }

  /**
   * Parse GPX using xml2js (Node.js)
   */
  private async parseNode(xmlContent: string): Promise<GPXData> {
    // Dynamic import for Node.js environment
    const { parseString } = await import('xml2js');

    return new Promise((resolve, reject) => {
      parseString(xmlContent, (err: any, result: any) => {
        if (err) {
          reject(new Error(`Failed to parse GPX: ${err.message}`));
          return;
        }

        try {
          const gpxData = this.extractGPXData(result);
          resolve(gpxData);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  /**
   * Extract GPX data from parsed XML object (xml2js format)
   */
  private extractGPXData(parsedXml: any): GPXData {
    const gpx = parsedXml.gpx;
    
    if (!gpx) {
      throw new Error('Invalid GPX file: missing gpx root element');
    }

    const trackPoints: GPXTrackPoint[] = [];
    
    // Extract metadata
    const name = gpx.metadata?.[0]?.name?.[0] || undefined;
    const description = gpx.metadata?.[0]?.desc?.[0] || undefined;

    // Extract track points from all tracks and segments
    const tracks = gpx.trk || [];
    
    for (const track of tracks) {
      const segments = track.trkseg || [];
      
      for (const segment of segments) {
        const points = segment.trkpt || [];
        
        for (const point of points) {
          const lat = parseFloat(point.$.lat);
          const lon = parseFloat(point.$.lon);
          
          if (isNaN(lat) || isNaN(lon)) {
            continue; // Skip invalid points
          }

          const trackPoint: GPXTrackPoint = {
            lat,
            lon,
            elevation: point.ele?.[0] ? parseFloat(point.ele[0]) : undefined,
            time: point.time?.[0] ? new Date(point.time[0]) : undefined,
          };

          trackPoints.push(trackPoint);
        }
      }
    }

    if (trackPoints.length === 0) {
      throw new Error('No valid track points found in GPX file');
    }

    return {
      name,
      description,
      trackPoints,
    };
  }

  /**
   * Process GPX data and calculate all metrics
   * @param gpxData Raw GPX data
   * @param smoothingWindow Window size for speed smoothing (default: 5)
   * @returns Processed metrics with all calculations
   */
  processMetrics(gpxData: GPXData, smoothingWindow: number = 5): GPXMetrics {
    const points: ProcessedPoint[] = [];
    const trackPoints = gpxData.trackPoints;

    if (trackPoints.length === 0) {
      throw new Error('No track points to process');
    }

    // Estimate missing timestamps if needed
    const hasTimestamps = trackPoints.some(p => p.time !== undefined);
    let startTime: Date;
    
    if (hasTimestamps) {
      startTime = trackPoints.find(p => p.time)!.time!;
    } else {
      startTime = new Date();
      this.estimateTimestamps(trackPoints, startTime);
    }

    // Estimate missing elevations if needed
    this.estimateElevations(trackPoints);

    // Calculate metrics for each point
    let cumulativeDistance = 0;
    const speeds: number[] = [];

    for (let i = 0; i < trackPoints.length; i++) {
      const current = trackPoints[i];
      const previous = i > 0 ? trackPoints[i - 1] : null;

      // Calculate distance from previous point
      let distance = 0;
      let speed = 0;
      let grade = 0;

      if (previous) {
        distance = calculateDistance(
          previous.lat,
          previous.lon,
          current.lat,
          current.lon
        );
        cumulativeDistance += distance;

        // Calculate speed
        const timeDiff = current.time && previous.time
          ? (current.time.getTime() - previous.time.getTime()) / 1000
          : 1; // Default 1 second if no time
        
        speed = calculateSpeed(distance, timeDiff);
        speeds.push(speed);

        // Calculate grade
        if (current.elevation !== undefined && previous.elevation !== undefined) {
          const elevationDiff = current.elevation - previous.elevation;
          grade = calculateGrade(elevationDiff, distance);
        }
      } else {
        speeds.push(0);
      }

      const processedPoint: ProcessedPoint = {
        lat: current.lat,
        lon: current.lon,
        elevation: current.elevation || 0,
        time: current.time || startTime,
        speed,
        distance: cumulativeDistance,
        grade,
        timestamp: current.time ? current.time.getTime() - startTime.getTime() : 0,
        elapsedTime: current.time ? (current.time.getTime() - startTime.getTime()) / 1000 : 0,
      };

      points.push(processedPoint);
    }

    // Smooth speed data to reduce GPS noise
    const smoothedSpeeds = movingAverage(speeds, smoothingWindow);
    points.forEach((point, i) => {
      point.speed = smoothedSpeeds[i];
    });

    // Calculate summary metrics
    const elevations = points.map(p => p.elevation).filter(e => !isNaN(e));
    const maxElevation = Math.max(...elevations);
    const minElevation = Math.min(...elevations);

    // Calculate total ascent and descent
    let totalAscent = 0;
    let totalDescent = 0;
    
    for (let i = 1; i < points.length; i++) {
      const elevDiff = points[i].elevation - points[i - 1].elevation;
      if (elevDiff > 0) {
        totalAscent += elevDiff;
      } else {
        totalDescent += Math.abs(elevDiff);
      }
    }

    const lastPoint = points[points.length - 1];
    const totalTime = lastPoint.elapsedTime;
    const avgSpeed = totalTime > 0 ? (cumulativeDistance / totalTime) * 3600 : 0;
    const maxSpeed = Math.max(...speeds);

    return {
      points,
      totalDistance: cumulativeDistance,
      totalTime,
      maxSpeed,
      avgSpeed,
      maxElevation,
      minElevation,
      totalAscent,
      totalDescent,
      startTime,
      endTime: lastPoint.time,
    };
  }

  /**
   * Estimate timestamps if missing, assuming constant speed
   */
  private estimateTimestamps(trackPoints: GPXTrackPoint[], startTime: Date): void {
    // Calculate total distance
    let totalDistance = 0;
    for (let i = 1; i < trackPoints.length; i++) {
      const prev = trackPoints[i - 1];
      const curr = trackPoints[i];
      totalDistance += calculateDistance(prev.lat, prev.lon, curr.lat, curr.lon);
    }

    // Assume average speed of 25 km/h for estimation
    const estimatedSpeed = 25;
    const totalTime = (totalDistance / estimatedSpeed) * 3600; // seconds

    // Distribute time proportionally
    let cumulativeDistance = 0;
    trackPoints[0].time = startTime;

    for (let i = 1; i < trackPoints.length; i++) {
      const prev = trackPoints[i - 1];
      const curr = trackPoints[i];
      const distance = calculateDistance(prev.lat, prev.lon, curr.lat, curr.lon);
      cumulativeDistance += distance;

      const ratio = cumulativeDistance / totalDistance;
      const elapsedMs = ratio * totalTime * 1000;
      curr.time = new Date(startTime.getTime() + elapsedMs);
    }
  }

  /**
   * Estimate missing elevations using linear interpolation
   */
  private estimateElevations(trackPoints: GPXTrackPoint[]): void {
    // Find first valid elevation
    let lastValidIndex = -1;
    let lastValidElevation = 0;

    for (let i = 0; i < trackPoints.length; i++) {
      if (trackPoints[i].elevation !== undefined) {
        lastValidIndex = i;
        lastValidElevation = trackPoints[i].elevation!;
        break;
      }
    }

    // If no elevations at all, set all to 0
    if (lastValidIndex === -1) {
      trackPoints.forEach(p => p.elevation = 0);
      return;
    }

    // Fill in missing elevations
    for (let i = 0; i < trackPoints.length; i++) {
      if (trackPoints[i].elevation === undefined) {
        // Find next valid elevation
        let nextValidIndex = -1;
        let nextValidElevation = lastValidElevation;

        for (let j = i + 1; j < trackPoints.length; j++) {
          if (trackPoints[j].elevation !== undefined) {
            nextValidIndex = j;
            nextValidElevation = trackPoints[j].elevation!;
            break;
          }
        }

        // Interpolate
        if (nextValidIndex !== -1) {
          const ratio = (i - lastValidIndex) / (nextValidIndex - lastValidIndex);
          trackPoints[i].elevation = lastValidElevation + ratio * (nextValidElevation - lastValidElevation);
        } else {
          trackPoints[i].elevation = lastValidElevation;
        }
      } else {
        lastValidIndex = i;
        lastValidElevation = trackPoints[i].elevation!;
      }
    }
  }

  /**
   * Get data at specific time with interpolation
   * @param metrics Processed GPX metrics
   * @param timeMs Time in milliseconds from start
   * @returns Interpolated point data
   */
  getDataAtTime(metrics: GPXMetrics, timeMs: number): ProcessedPoint | null {
    const points = metrics.points;
    
    if (points.length === 0) return null;
    if (timeMs <= 0) return points[0];
    if (timeMs >= points[points.length - 1].timestamp) {
      return points[points.length - 1];
    }

    // Find surrounding points
    let beforeIndex = 0;
    let afterIndex = points.length - 1;

    for (let i = 0; i < points.length - 1; i++) {
      if (points[i].timestamp <= timeMs && points[i + 1].timestamp > timeMs) {
        beforeIndex = i;
        afterIndex = i + 1;
        break;
      }
    }

    const before = points[beforeIndex];
    const after = points[afterIndex];

    // Linear interpolation
    const ratio = (timeMs - before.timestamp) / (after.timestamp - before.timestamp);

    return {
      lat: before.lat + ratio * (after.lat - before.lat),
      lon: before.lon + ratio * (after.lon - before.lon),
      elevation: before.elevation + ratio * (after.elevation - before.elevation),
      speed: before.speed + ratio * (after.speed - before.speed),
      distance: before.distance + ratio * (after.distance - before.distance),
      grade: before.grade + ratio * (after.grade - before.grade),
      time: new Date(before.time.getTime() + ratio * (after.time.getTime() - before.time.getTime())),
      timestamp: timeMs,
      elapsedTime: timeMs / 1000,
    };
  }
}
