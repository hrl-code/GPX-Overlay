import type { ProcessedPoint } from '@/types/gpx.types';
import type { OverlayStyle } from '@/types/overlay.types';
import {
  formatTime,
  formatDistance,
  formatSpeed,
  formatElevation,
} from './gps-utils';

/**
 * Overlay Renderer Engine
 * 
 * Handles rendering of all overlay components to a canvas
 * with support for real-time preview and frame-by-frame export
 */
export class OverlayRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private style: OverlayStyle;

  constructor(canvas: HTMLCanvasElement, style: OverlayStyle) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: true });
    
    if (!ctx) {
      throw new Error('Failed to get 2D context from canvas');
    }
    
    this.ctx = ctx;
    this.style = style;

    // Set canvas dimensions
    this.canvas.width = style.width;
    this.canvas.height = style.height;
  }

  /**
   * Update style configuration
   */
  updateStyle(style: OverlayStyle): void {
    this.style = style;
    this.canvas.width = style.width;
    this.canvas.height = style.height;
  }

  /**
   * Render a single frame with current data
   * @param data Current GPS data point
   * @param progress Progress ratio (0-1) through the track
   */
  render(data: ProcessedPoint, progress: number): void {
    const ctx = this.ctx;
    const style = this.style;

    // Clear canvas
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Set background if not transparent
    if (style.backgroundColor !== 'transparent') {
      ctx.fillStyle = style.backgroundColor;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Render each component
    if (style.components.speedometer) {
      // Check if this is bar style (radius > 200 indicates bar width)
      if (style.speedometer.radius > 200 && style.speedometer.arcWidth < 50) {
        this.renderSpeedBar(data.speed);
      } else {
        this.renderSpeedometer(data.speed);
      }
    }

    if (style.components.speedText) {
      this.renderSpeedText(data.speed);
    }

    if (style.components.altitude) {
      this.renderAltitude(data.elevation);
    }

    if (style.components.distance) {
      this.renderDistance(data.distance);
    }

    if (style.components.time) {
      this.renderTime(data.elapsedTime);
    }

    if (style.components.grade) {
      this.renderGrade(data.grade);
    }

    if (style.components.progressBar) {
      this.renderProgressBar(progress);
    }
  }

  /**
   * Render Forza Horizon 5 authentic circular speedometer
   */
  private renderSpeedometer(speed: number): void {
    const ctx = this.ctx;
    const config = this.style.speedometer;
    
    const centerX = config.x;
    const centerY = config.y;
    const radius = config.radius;

    // Convert angles to radians
    const startAngle = (config.startAngle * Math.PI) / 180;
    const endAngle = (config.endAngle * Math.PI) / 180;
    const totalAngle = endAngle - startAngle;

    // Calculate speed progress
    const speedRatio = Math.min(speed / config.maxSpeed, 1);
    const speedAngle = startAngle + totalAngle * speedRatio;

    // Draw background circle (dark grey)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(40, 40, 40, 0.7)';
    ctx.fill();

    // Draw thin outer ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 2, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(80, 80, 80, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw tick marks - small dots around the circle
    const totalTicks = 40;
    for (let i = 0; i < totalTicks; i++) {
      const angle = startAngle + (totalAngle * i) / (totalTicks - 1);
      const tickRadius = radius - 12;
      const tickSize = i % 5 === 0 ? 3 : 1.5; // Larger every 5 ticks
      
      const x = centerX + Math.cos(angle) * tickRadius;
      const y = centerY + Math.sin(angle) * tickRadius;

      ctx.beginPath();
      ctx.arc(x, y, tickSize, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(150, 150, 150, 0.6)';
      ctx.fill();
    }

    // Draw speed labels (small numbers around edge)
    if (config.showLabels) {
      ctx.font = '11px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(180, 180, 180, 0.7)';

      const labelStep = 40; // Every 40 km/h
      const labelCount = Math.floor(config.maxSpeed / labelStep);
      
      for (let i = 0; i <= labelCount; i++) {
        const labelSpeed = i * labelStep;
        const angle = startAngle + (totalAngle * labelSpeed) / config.maxSpeed;
        const labelRadius = radius - 28;
        
        const x = centerX + Math.cos(angle) * labelRadius;
        const y = centerY + Math.sin(angle) * labelRadius;
        
        ctx.fillText(labelSpeed.toString(), x, y);
      }
    }

    // Draw green arc (current speed)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 8, startAngle, speedAngle);
    ctx.strokeStyle = config.color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Add glow to green arc
    ctx.shadowColor = config.color;
    ctx.shadowBlur = 15;
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Draw redline arc (red at the end)
    const redlineStart = startAngle + totalAngle * 0.80; // Start red at 80%
    if (speedRatio > 0.80) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 8, redlineStart, speedAngle);
      ctx.strokeStyle = '#ff2244';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      ctx.shadowColor = '#ff2244';
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Draw needle (simple white line)
    const needleLength = radius - 45;
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(speedAngle) * needleLength,
      centerY + Math.sin(speedAngle) * needleLength
    );
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Small "KM/H" text below center
    ctx.font = 'bold 11px Arial';
    ctx.fillStyle = 'rgba(180, 180, 180, 0.7)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KM/H', centerX, centerY + 20);
  }

  /**
   * Render horizontal speed bar
   */
  private renderSpeedBar(speed: number): void {
    const ctx = this.ctx;
    const config = this.style.speedometer;
    
    const x = config.x;
    const y = config.y;
    const barWidth = config.radius; // Using radius as width
    const barHeight = config.arcWidth; // Using arcWidth as height
    const maxSpeed = config.maxSpeed;

    // Calculate speed percentage
    const speedRatio = Math.min(speed / maxSpeed, 1);
    const fillWidth = barWidth * speedRatio;

    // Draw background bar with rounded ends
    const radius = barHeight / 2;
    ctx.fillStyle = config.backgroundColor;
    this.roundRect(ctx, x, y - barHeight / 2, barWidth, barHeight, radius);
    ctx.fill();

    // Draw border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw filled portion with gradient
    if (fillWidth > 0) {
      const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
      gradient.addColorStop(0, config.color);
      gradient.addColorStop(0.5, config.color);
      
      // Red zone at 80%+
      if (speedRatio > 0.8) {
        gradient.addColorStop(0.8, config.color);
        gradient.addColorStop(1, '#ff2244');
      } else {
        gradient.addColorStop(1, config.color);
      }

      // Add glow
      ctx.shadowColor = config.color;
      ctx.shadowBlur = 20;

      ctx.fillStyle = gradient;
      this.roundRect(ctx, x, y - barHeight / 2, fillWidth, barHeight, radius);
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Draw tick marks
    if (config.showTicks) {
      const tickCount = 10;
      for (let i = 0; i <= tickCount; i++) {
        const tickX = x + (barWidth * i) / tickCount;
        const tickHeight = i % 2 === 0 ? 12 : 6;
        
        ctx.beginPath();
        ctx.moveTo(tickX, y - barHeight / 2 - 8);
        ctx.lineTo(tickX, y - barHeight / 2 - 8 - tickHeight);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Draw speed labels
    if (config.showLabels) {
      const labelCount = 5;
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';

      for (let i = 0; i <= labelCount; i++) {
        const labelX = x + (barWidth * i) / labelCount;
        const labelSpeed = (maxSpeed * i) / labelCount;
        ctx.fillText(Math.round(labelSpeed).toString(), labelX, y - barHeight / 2 - 25);
      }
    }
  }

  /**
   * Render speed as large italic text (Forza style)
   */
  private renderSpeedText(speed: number): void {
    const ctx = this.ctx;
    const config = this.style.speedText;

    // Save context for italic transformation
    ctx.save();
    
    // Apply italic slant (skew)
    ctx.translate(config.x, config.y);
    ctx.transform(1, 0, -0.15, 1, 0, 0); // Italic skew
    ctx.translate(-config.x, -config.y);

    ctx.font = `bold ${config.fontSize}px ${config.fontFamily}`;
    ctx.fillStyle = config.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Add strong shadow for visibility
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;

    const speedText = Math.round(speed).toString();
    ctx.fillText(speedText, config.x, config.y);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Restore context
    ctx.restore();

    // Draw unit below (not italic, smaller, grey)
    if (config.showUnit) {
      ctx.font = `bold ${config.fontSize * 0.18}px ${config.fontFamily}`;
      ctx.fillStyle = 'rgba(180, 180, 180, 0.7)';
      ctx.textAlign = 'center';
      ctx.fillText(config.unit.toLowerCase(), config.x, config.y + config.fontSize * 0.5);
    }
  }

  /**
   * Render altitude with icon and background panel
   */
  private renderAltitude(elevation: number): void {
    const ctx = this.ctx;
    const config = this.style.altitude;

    // Draw background panel
    const panelWidth = 240;
    const panelHeight = 70;
    const panelX = config.x - panelWidth + 10;
    const panelY = config.y - panelHeight / 2;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.roundRect(ctx, panelX, panelY, panelWidth, panelHeight, 8);
    ctx.fill();

    // Draw icon (mountain triangle) with glow
    if (config.showIcon) {
      const iconX = panelX + 30;
      
      // Icon glow
      ctx.shadowColor = config.iconColor;
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.moveTo(iconX - 15, config.y + 12);
      ctx.lineTo(iconX, config.y - 18);
      ctx.lineTo(iconX + 15, config.y + 12);
      ctx.closePath();
      ctx.fillStyle = config.iconColor;
      ctx.fill();
      
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Draw label
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.textAlign = 'left';
    ctx.fillText('ALTITUDE', panelX + 65, config.y - 12);

    // Draw value
    ctx.font = `bold ${config.fontSize}px ${config.fontFamily}`;
    ctx.fillStyle = config.color;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const elevationText = formatElevation(elevation);
    ctx.fillText(elevationText, config.x, config.y + 8);
  }

  /**
   * Render distance with icon and background panel
   */
  private renderDistance(distance: number): void {
    const ctx = this.ctx;
    const config = this.style.distance;

    // Draw background panel
    const panelWidth = 240;
    const panelHeight = 70;
    const panelX = config.x - panelWidth + 10;
    const panelY = config.y - panelHeight / 2;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.roundRect(ctx, panelX, panelY, panelWidth, panelHeight, 8);
    ctx.fill();

    // Draw icon (location pin) with glow
    if (config.showIcon) {
      const iconX = panelX + 30;
      
      // Icon glow
      ctx.shadowColor = config.iconColor;
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.arc(iconX, config.y - 5, 10, 0, 2 * Math.PI);
      ctx.fillStyle = config.iconColor;
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(iconX, config.y + 5);
      ctx.lineTo(iconX, config.y + 18);
      ctx.strokeStyle = config.iconColor;
      ctx.lineWidth = 4;
      ctx.stroke();
      
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Draw label
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.textAlign = 'left';
    ctx.fillText('DISTANCE', panelX + 65, config.y - 12);

    // Draw value
    ctx.font = `bold ${config.fontSize}px ${config.fontFamily}`;
    ctx.fillStyle = config.color;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const distanceText = formatDistance(distance);
    ctx.fillText(distanceText, config.x, config.y + 8);
  }

  /**
   * Render elapsed time with background panel
   */
  private renderTime(elapsedTime: number): void {
    const ctx = this.ctx;
    const config = this.style.time;

    // Draw background panel
    const panelWidth = 240;
    const panelHeight = 70;
    const panelX = config.x - panelWidth + 10;
    const panelY = config.y - panelHeight / 2;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.roundRect(ctx, panelX, panelY, panelWidth, panelHeight, 8);
    ctx.fill();

    // Draw clock icon with glow
    const iconX = panelX + 30;
    const iconY = config.y;
    const iconRadius = 14;

    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.arc(iconX, iconY, iconRadius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Clock hands
    ctx.beginPath();
    ctx.moveTo(iconX, iconY);
    ctx.lineTo(iconX, iconY - iconRadius * 0.6);
    ctx.moveTo(iconX, iconY);
    ctx.lineTo(iconX + iconRadius * 0.5, iconY);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Draw label
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.textAlign = 'left';
    ctx.fillText('TIME', panelX + 65, config.y - 12);

    // Draw value
    ctx.font = `bold ${config.fontSize}px ${config.fontFamily}`;
    ctx.fillStyle = config.color;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const timeText = formatTime(elapsedTime);
    ctx.fillText(timeText, config.x, config.y + 8);
  }

  /**
   * Render grade/slope percentage with background panel
   */
  private renderGrade(grade: number): void {
    const ctx = this.ctx;
    const config = this.style.grade;

    // Draw background panel
    const panelWidth = 240;
    const panelHeight = 70;
    const panelX = config.x - panelWidth + 10;
    const panelY = config.y - panelHeight / 2;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.roundRect(ctx, panelX, panelY, panelWidth, panelHeight, 8);
    ctx.fill();

    // Draw arrow indicating direction with glow
    if (config.showArrow) {
      const arrowX = panelX + 30;
      const arrowY = config.y;
      const arrowSize = 20;

      const gradeColor = grade > 0 ? '#ff4444' : '#44ff88';
      
      ctx.shadowColor = gradeColor;
      ctx.shadowBlur = 12;

      ctx.beginPath();
      if (grade > 0) {
        // Upward arrow
        ctx.moveTo(arrowX, arrowY - arrowSize / 2);
        ctx.lineTo(arrowX - arrowSize / 2, arrowY + arrowSize / 2);
        ctx.lineTo(arrowX + arrowSize / 2, arrowY + arrowSize / 2);
      } else {
        // Downward arrow
        ctx.moveTo(arrowX, arrowY + arrowSize / 2);
        ctx.lineTo(arrowX - arrowSize / 2, arrowY - arrowSize / 2);
        ctx.lineTo(arrowX + arrowSize / 2, arrowY - arrowSize / 2);
      }
      ctx.closePath();
      
      ctx.fillStyle = gradeColor;
      ctx.fill();
      
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Draw label
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.textAlign = 'left';
    ctx.fillText('GRADE', panelX + 65, config.y - 12);

    // Draw value
    ctx.font = `bold ${config.fontSize}px ${config.fontFamily}`;
    ctx.fillStyle = config.color;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const gradeText = `${Math.abs(grade).toFixed(1)}%`;
    ctx.fillText(gradeText, config.x, config.y + 8);
  }

  /**
   * Render progress bar
   */
  private renderProgressBar(progress: number): void {
    const ctx = this.ctx;
    const config = this.style.progressBar;

    const x = config.x;
    const y = config.y;
    const width = config.width;
    const height = config.height;
    const radius = config.borderRadius;

    // Draw background
    this.roundRect(ctx, x, y, width, height, radius);
    ctx.fillStyle = config.backgroundColor;
    ctx.fill();

    // Draw progress
    const progressWidth = width * progress;
    if (progressWidth > 0) {
      this.roundRect(ctx, x, y, progressWidth, height, radius);
      ctx.fillStyle = config.color;
      ctx.fill();
    }
  }

  /**
   * Helper to draw rounded rectangle
   */
  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  /**
   * Export current canvas as blob
   */
  async exportFrame(format: 'png' | 'jpeg' = 'png'): Promise<Blob> {
    return new Promise((resolve, reject) => {
      this.canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to export frame'));
          }
        },
        `image/${format}`,
        1.0
      );
    });
  }

  /**
   * Get canvas element
   */
  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }
}
