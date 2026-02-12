import React, { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { getCSSFilters, getCSSTransform } from '@/types/video-edits.types';
import DraggableModal from './DraggableModal';

interface VideoEditorPanelProps {
  onClose: () => void;
  initialTab?: 'trim' | 'transform' | 'filters' | 'speed';
}

const VideoEditorPanel: React.FC<VideoEditorPanelProps> = ({ onClose, initialTab = 'trim' }) => {
  const { videoEdits, updateVideoEdits, resetVideoEdits, videoDuration } = useAppStore();
  const [activeTab, setActiveTab] = useState<'trim' | 'transform' | 'filters' | 'speed'>(initialTab);

  const handleReset = () => {
    if (confirm('¿Resetear todas las ediciones de video?')) {
      resetVideoEdits();
    }
  };

  return (
    <DraggableModal
      title="Editor de Video"
      onClose={onClose}
      onReset={handleReset}
      width="700px"
      maxHeight="90vh"
    >
      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid #333',
          background: '#1a1a1a',
        }}
      >
        {[
          { id: 'trim', label: '✂️ Recortar', name: 'trim' },
          { id: 'transform', label: '🔄 Transformar', name: 'transform' },
          { id: 'filters', label: '🎨 Filtros', name: 'filters' },
          { id: 'speed', label: '⚡ Velocidad', name: 'speed' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.name as any)}
            style={{
              flex: 1,
              padding: '14px',
              background: activeTab === tab.name ? '#222' : 'transparent',
              color: activeTab === tab.name ? '#00ff88' : '#888',
              border: 'none',
              borderBottom: activeTab === tab.name ? '2px solid #00ff88' : 'none',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
        }}
      >
        {activeTab === 'trim' && (
          <TrimTab videoEdits={videoEdits} updateVideoEdits={updateVideoEdits} videoDuration={videoDuration} />
        )}
        {activeTab === 'transform' && (
          <TransformTab videoEdits={videoEdits} updateVideoEdits={updateVideoEdits} />
        )}
        {activeTab === 'filters' && (
          <FiltersTab videoEdits={videoEdits} updateVideoEdits={updateVideoEdits} />
        )}
        {activeTab === 'speed' && (
          <SpeedTab videoEdits={videoEdits} updateVideoEdits={updateVideoEdits} />
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '16px 24px',
          borderTop: '1px solid #333',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={onClose}
          style={{
            padding: '12px 32px',
            background: '#00ff88',
            color: '#000',
            border: 'none',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Aplicar
        </button>
      </div>
    </DraggableModal>
  );
};

// Trim Tab
const TrimTab: React.FC<any> = ({ videoEdits, updateVideoEdits, videoDuration }) => {
  const maxDuration = videoDuration ? videoDuration * 1000 : 60000;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>
          Recortar Video
        </h3>
        <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>
          Ajusta los puntos de inicio y fin del video
        </p>

        <SliderControl
          label="Inicio"
          value={videoEdits.trimStart}
          min={0}
          max={maxDuration}
          step={100}
          unit="s"
          format={(v) => (v / 1000).toFixed(1)}
          onChange={(v) => updateVideoEdits({ trimStart: v })}
        />

        <SliderControl
          label="Fin"
          value={videoEdits.trimEnd || maxDuration}
          min={0}
          max={maxDuration}
          step={100}
          unit="s"
          format={(v) => (v / 1000).toFixed(1)}
          onChange={(v) => updateVideoEdits({ trimEnd: v })}
        />
      </div>

      <InfoBox>
        Duración final: {((videoEdits.trimEnd || maxDuration) - videoEdits.trimStart) / 1000}s
      </InfoBox>
    </div>
  );
};

// Transform Tab
const TransformTab: React.FC<any> = ({ videoEdits, updateVideoEdits }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>
          Rotación
        </h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          {[0, 90, 180, 270].map((angle) => (
            <button
              key={angle}
              onClick={() => updateVideoEdits({ rotation: angle as any })}
              style={{
                flex: 1,
                padding: '12px',
                background: videoEdits.rotation === angle ? '#00ff88' : '#2a2a2a',
                color: videoEdits.rotation === angle ? '#000' : '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {angle}°
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>
          Voltear
        </h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <ToggleButton
            label="↔️ Horizontal"
            active={videoEdits.flipHorizontal}
            onClick={() => updateVideoEdits({ flipHorizontal: !videoEdits.flipHorizontal })}
          />
          <ToggleButton
            label="↕️ Vertical"
            active={videoEdits.flipVertical}
            onClick={() => updateVideoEdits({ flipVertical: !videoEdits.flipVertical })}
          />
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>
          Escala
        </h3>
        <SliderControl
          label="Tamaño"
          value={videoEdits.scale}
          min={0.1}
          max={3.0}
          step={0.1}
          unit="x"
          format={(v) => v.toFixed(1)}
          onChange={(v) => updateVideoEdits({ scale: v })}
        />
      </div>
    </div>
  );
};

// Filters Tab
const FiltersTab: React.FC<any> = ({ videoEdits, updateVideoEdits }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <SliderControl
        label="Brillo"
        value={videoEdits.brightness}
        min={-100}
        max={100}
        step={1}
        unit=""
        onChange={(v) => updateVideoEdits({ brightness: v })}
      />

      <SliderControl
        label="Contraste"
        value={videoEdits.contrast}
        min={-100}
        max={100}
        step={1}
        unit=""
        onChange={(v) => updateVideoEdits({ contrast: v })}
      />

      <SliderControl
        label="Saturación"
        value={videoEdits.saturation}
        min={-100}
        max={100}
        step={1}
        unit=""
        onChange={(v) => updateVideoEdits({ saturation: v })}
      />

      <SliderControl
        label="Matiz"
        value={videoEdits.hue}
        min={-180}
        max={180}
        step={1}
        unit="°"
        onChange={(v) => updateVideoEdits({ hue: v })}
      />

      <SliderControl
        label="Desenfoque"
        value={videoEdits.blur}
        min={0}
        max={20}
        step={1}
        unit="px"
        onChange={(v) => updateVideoEdits({ blur: v })}
      />
    </div>
  );
};

// Speed Tab
const SpeedTab: React.FC<any> = ({ videoEdits, updateVideoEdits }) => {
  const speedPresets = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>
          Velocidad de Reproducción
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {speedPresets.map((speed) => (
            <button
              key={speed}
              onClick={() => updateVideoEdits({ playbackSpeed: speed })}
              style={{
                padding: '16px 12px',
                background: videoEdits.playbackSpeed === speed ? '#00ff88' : '#2a2a2a',
                color: videoEdits.playbackSpeed === speed ? '#000' : '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>
          Volumen
        </h3>
        <SliderControl
          label="Audio"
          value={videoEdits.volume}
          min={0}
          max={200}
          step={5}
          unit="%"
          onChange={(v) => updateVideoEdits({ volume: v })}
        />
        <div style={{ marginTop: '12px' }}>
          <ToggleButton
            label="🔇 Silenciar"
            active={videoEdits.muted}
            onClick={() => updateVideoEdits({ muted: !videoEdits.muted })}
          />
        </div>
      </div>

      <InfoBox>
        {videoEdits.playbackSpeed < 1 ? 'Cámara lenta' : videoEdits.playbackSpeed > 1 ? 'Cámara rápida' : 'Velocidad normal'}
      </InfoBox>
    </div>
  );
};

// Reusable Components
const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  format?: (v: number) => string;
  onChange: (value: number) => void;
}> = ({ label, value, min, max, step, unit = '', format, onChange }) => {
  const displayValue = format ? format(value) : value;

  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <label style={{ fontSize: '13px', color: '#aaa' }}>{label}</label>
        <span style={{ fontSize: '13px', color: '#00ff88', fontWeight: 600 }}>
          {displayValue}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: '100%',
          height: '6px',
          background: '#3a3a3a',
          borderRadius: '3px',
          outline: 'none',
          cursor: 'pointer',
        }}
      />
    </div>
  );
};

const ToggleButton: React.FC<{
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ label, active, onClick }) => {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '12px',
        background: active ? '#00ff88' : '#2a2a2a',
        color: active ? '#000' : '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
};

const InfoBox: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      style={{
        padding: '12px 16px',
        background: '#2a2a2a',
        borderRadius: '8px',
        fontSize: '13px',
        color: '#aaa',
        border: '1px solid #3a3a3a',
      }}
    >
      {children}
    </div>
  );
};

export default VideoEditorPanel;
