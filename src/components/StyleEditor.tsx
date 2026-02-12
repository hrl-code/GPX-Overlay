import React, { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { ANALOG_STYLE, DIGITAL_STYLE, BAR_STYLE, SIMPLE_STYLE, COMPLETE_STYLE } from '@/config/overlay-presets';

interface StyleEditorProps {
  onClose: () => void;
}

const StyleEditor: React.FC<StyleEditorProps> = ({ onClose }) => {
  const { overlayStyle, setOverlayStyle } = useAppStore();
  const [activeTab, setActiveTab] = useState<'components' | 'speedometer' | 'text'>('components');

  const handlePresetSelect = (preset: 'analog' | 'digital' | 'bar' | 'simple' | 'complete') => {
    switch (preset) {
      case 'analog':
        setOverlayStyle(ANALOG_STYLE);
        break;
      case 'digital':
        setOverlayStyle(DIGITAL_STYLE);
        break;
      case 'bar':
        setOverlayStyle(BAR_STYLE);
        break;
      case 'simple':
        setOverlayStyle(SIMPLE_STYLE);
        break;
      case 'complete':
        setOverlayStyle(COMPLETE_STYLE);
        break;
    }
  };

  const updateComponent = (component: keyof typeof overlayStyle.components, enabled: boolean) => {
    setOverlayStyle({
      ...overlayStyle,
      components: {
        ...overlayStyle.components,
        [component]: enabled,
      },
    });
  };

  const updateSpeedometerConfig = (key: string, value: any) => {
    setOverlayStyle({
      ...overlayStyle,
      speedometer: {
        ...overlayStyle.speedometer,
        [key]: value,
      },
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '600px',
          maxHeight: '80vh',
          background: '#222',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px',
            borderBottom: '1px solid #333',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Style Editor</h2>
          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              background: 'transparent',
              color: '#aaa',
              fontSize: '24px',
              borderRadius: '4px',
            }}
          >
            ×
          </button>
        </div>

        {/* Presets */}
        <div style={{ padding: '20px', borderBottom: '1px solid #333' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#aaa', marginBottom: '12px' }}>
            PRESETS
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <PresetButton onClick={() => handlePresetSelect('analog')}>⚙ Analog</PresetButton>
            <PresetButton onClick={() => handlePresetSelect('digital')}>🔢 Digital</PresetButton>
            <PresetButton onClick={() => handlePresetSelect('bar')}>📊 Bar</PresetButton>
            <PresetButton onClick={() => handlePresetSelect('simple')}>✨ Simple</PresetButton>
            <PresetButton onClick={() => handlePresetSelect('complete')}>🏁 Complete</PresetButton>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #333' }}>
          <Tab
            active={activeTab === 'components'}
            onClick={() => setActiveTab('components')}
          >
            Components
          </Tab>
          <Tab
            active={activeTab === 'speedometer'}
            onClick={() => setActiveTab('speedometer')}
          >
            Speedometer
          </Tab>
          <Tab
            active={activeTab === 'text'}
            onClick={() => setActiveTab('text')}
          >
            Text Styling
          </Tab>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {activeTab === 'components' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <CheckboxField
                label="Speedometer"
                checked={overlayStyle.components.speedometer}
                onChange={(checked) => updateComponent('speedometer', checked)}
              />
              <CheckboxField
                label="Speed Text"
                checked={overlayStyle.components.speedText}
                onChange={(checked) => updateComponent('speedText', checked)}
              />
              <CheckboxField
                label="Altitude"
                checked={overlayStyle.components.altitude}
                onChange={(checked) => updateComponent('altitude', checked)}
              />
              <CheckboxField
                label="Distance"
                checked={overlayStyle.components.distance}
                onChange={(checked) => updateComponent('distance', checked)}
              />
              <CheckboxField
                label="Time"
                checked={overlayStyle.components.time}
                onChange={(checked) => updateComponent('time', checked)}
              />
              <CheckboxField
                label="Grade/Slope"
                checked={overlayStyle.components.grade}
                onChange={(checked) => updateComponent('grade', checked)}
              />
              <CheckboxField
                label="Progress Bar"
                checked={overlayStyle.components.progressBar}
                onChange={(checked) => updateComponent('progressBar', checked)}
              />
              <CheckboxField
                label="Elevation Graph"
                checked={overlayStyle.components.elevationGraph}
                onChange={(checked) => updateComponent('elevationGraph', checked)}
              />
            </div>
          )}

          {activeTab === 'speedometer' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <NumberField
                label="Radius"
                value={overlayStyle.speedometer.radius}
                onChange={(value) => updateSpeedometerConfig('radius', value)}
                min={50}
                max={200}
              />
              <NumberField
                label="Arc Width"
                value={overlayStyle.speedometer.arcWidth}
                onChange={(value) => updateSpeedometerConfig('arcWidth', value)}
                min={5}
                max={50}
              />
              <NumberField
                label="Max Speed"
                value={overlayStyle.speedometer.maxSpeed}
                onChange={(value) => updateSpeedometerConfig('maxSpeed', value)}
                min={50}
                max={300}
              />
              <ColorField
                label="Color"
                value={overlayStyle.speedometer.color}
                onChange={(value) => updateSpeedometerConfig('color', value)}
              />
              <CheckboxField
                label="Show Ticks"
                checked={overlayStyle.speedometer.showTicks}
                onChange={(checked) => updateSpeedometerConfig('showTicks', checked)}
              />
              <CheckboxField
                label="Show Labels"
                checked={overlayStyle.speedometer.showLabels}
                onChange={(checked) => updateSpeedometerConfig('showLabels', checked)}
              />
            </div>
          )}

          {activeTab === 'text' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <NumberField
                label="Speed Font Size"
                value={overlayStyle.speedText.fontSize}
                onChange={(value) =>
                  setOverlayStyle({
                    ...overlayStyle,
                    speedText: { ...overlayStyle.speedText, fontSize: value },
                  })
                }
                min={20}
                max={120}
              />
              <ColorField
                label="Speed Color"
                value={overlayStyle.speedText.color}
                onChange={(value) =>
                  setOverlayStyle({
                    ...overlayStyle,
                    speedText: { ...overlayStyle.speedText, color: value },
                  })
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Tab: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({
  active,
  onClick,
  children,
}) => (
  <button
    onClick={onClick}
    style={{
      flex: 1,
      padding: '12px',
      background: active ? '#2a2a2a' : 'transparent',
      color: active ? '#fff' : '#aaa',
      fontSize: '14px',
      fontWeight: 500,
      borderBottom: active ? '2px solid #00ff88' : 'none',
    }}
  >
    {children}
  </button>
);

const PresetButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({
  onClick,
  children,
}) => (
  <button
    onClick={onClick}
    style={{
      flex: 1,
      padding: '10px',
      background: '#2a2a2a',
      color: '#fff',
      fontSize: '14px',
      borderRadius: '4px',
    }}
  >
    {children}
  </button>
);

const CheckboxField: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
    />
    <span style={{ fontSize: '14px' }}>{label}</span>
  </label>
);

const NumberField: React.FC<{
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}> = ({ label, value, onChange, min, max }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <label style={{ fontSize: '14px', color: '#aaa' }}>{label}</label>
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      style={{ width: '100%' }}
    />
  </div>
);

const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ label, value, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <label style={{ fontSize: '14px', color: '#aaa' }}>{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="#00ff88"
      style={{ width: '100%' }}
    />
  </div>
);

export default StyleEditor;
