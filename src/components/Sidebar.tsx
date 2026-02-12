import React, { useState, useRef } from 'react';
import { useAppStore } from '@/store/app-store';
import { GPXParser } from '@/lib/gpx-parser';

interface SidebarProps {
  onOpenStyleEditor: () => void;
  onOpenExport: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onOpenStyleEditor, onOpenExport }) => {
  const {
    gpxFile,
    videoFile,
    gpxMetrics,
    setGPXFile,
    setGPXMetrics,
    setVideoFile,
  } = useAppStore();

  const [isDemoMode] = useState(!window.electron);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportGPX = async () => {
    if (!window.electron) {
      // Browser mode - use file input
      fileInputRef.current?.click();
      return;
    }
    
    const result = await window.electron.openGPXFile();
    if (result) {
      setGPXFile(result);
      
      // Parse GPX
      try {
        const parser = new GPXParser();
        const gpxData = await parser.parse(result.content);
        const metrics = parser.processMetrics(gpxData);
        setGPXMetrics(metrics);
      } catch (error) {
        console.error('Failed to parse GPX:', error);
        alert('Failed to parse GPX file');
      }
    }
  };

  const handleFileInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const result = { filePath: file.name, content };
      
      setGPXFile(result);
      
      const parser = new GPXParser();
      const gpxData = await parser.parse(result.content);
      const metrics = parser.processMetrics(gpxData);
      setGPXMetrics(metrics);
    } catch (error) {
      console.error('Failed to load GPX:', error);
      alert('Failed to load GPX file: ' + error);
    }
  };

  const handleLoadSampleGPX = async () => {
    try {
      const response = await fetch('/examples/sample-ride.gpx');
      const content = await response.text();
      const result = { filePath: 'examples/sample-ride.gpx', content };
      
      setGPXFile(result);
      
      const parser = new GPXParser();
      const gpxData = await parser.parse(result.content);
      const metrics = parser.processMetrics(gpxData);
      setGPXMetrics(metrics);
    } catch (error) {
      console.error('Failed to load demo GPX:', error);
      alert('Failed to load demo GPX file');
    }
  };

  const handleImportVideo = async () => {
    if (!window.electron) {
      alert('Video import is only available in the Electron app.');
      return;
    }
    
    const result = await window.electron.openVideoFile();
    if (result) {
      setVideoFile(result);
    }
  };

  return (
    <div
      style={{
        width: '280px',
        background: '#222',
        borderRight: '1px solid #2a2a2a',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px',
        gap: '20px',
        overflowY: 'auto',
      }}
    >
      {/* Hidden file input for browser mode */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".gpx"
        style={{ display: 'none' }}
        onChange={handleFileInputChange}
      />

      {isDemoMode && (
        <div
          style={{
            padding: '12px',
            background: '#2a2a2a',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#ffa500',
            border: '1px solid #ffa500',
          }}
        >
          <strong>Browser Mode</strong>
          <div style={{ marginTop: '4px', color: '#aaa' }}>
            Full GPX support available. Video import and export require Electron app.
          </div>
        </div>
      )}

      <Section title="Import">
        <Button onClick={handleImportGPX} fullWidth>
          {gpxFile ? '✓ GPX Loaded' : 'Import GPX File'}
        </Button>
        {isDemoMode && !gpxFile && (
          <Button onClick={handleLoadSampleGPX} fullWidth>
            Load Sample GPX
          </Button>
        )}
        <Button onClick={handleImportVideo} fullWidth disabled={isDemoMode}>
          {videoFile ? '✓ Video Loaded' : 'Import Video (Optional)'}
        </Button>
      </Section>

      {gpxMetrics && (
        <Section title="GPX Info">
          <InfoRow label="File" value={gpxFile?.filePath.split('/').pop() || 'Unknown'} />
          <InfoRow label="Duration" value={formatDuration(gpxMetrics.totalTime)} />
          <InfoRow label="Distance" value={`${gpxMetrics.totalDistance.toFixed(2)} km`} />
          <InfoRow label="Max Speed" value={`${Math.round(gpxMetrics.maxSpeed)} km/h`} />
          <InfoRow label="Avg Speed" value={`${Math.round(gpxMetrics.avgSpeed)} km/h`} />
          <InfoRow label="Elevation Gain" value={`${Math.round(gpxMetrics.totalAscent)} m`} />
        </Section>
      )}

      <Section title="Overlay">
        <Button onClick={onOpenStyleEditor} fullWidth>
          Edit Style
        </Button>
      </Section>

      <Section title="Export">
        <Button
          onClick={onOpenExport}
          fullWidth
          disabled={!gpxMetrics || isDemoMode}
          variant="primary"
        >
          {isDemoMode ? 'Export (Electron only)' : 'Export Overlay'}
        </Button>
      </Section>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#aaa', textTransform: 'uppercase' }}>
      {title}
    </h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {children}
    </div>
  </div>
);

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'primary';
}

const Button: React.FC<ButtonProps> = ({
  onClick,
  children,
  fullWidth,
  disabled,
  variant = 'default',
}) => {
  const isPrimary = variant === 'primary';
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: fullWidth ? '100%' : 'auto',
        padding: '10px 16px',
        background: isPrimary ? '#00ff88' : '#2a2a2a',
        color: isPrimary ? '#000' : '#fff',
        border: 'none',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = isPrimary ? '#00dd77' : '#3a3a3a';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = isPrimary ? '#00ff88' : '#2a2a2a';
      }}
    >
      {children}
    </button>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
    <span style={{ color: '#aaa' }}>{label}:</span>
    <span style={{ color: '#fff', fontWeight: 500 }}>{value}</span>
  </div>
);

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${secs}s`;
}

export default Sidebar;
