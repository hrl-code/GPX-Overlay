import React from 'react';

const TitleBar: React.FC = () => {
  const isElectron = !!window.electron;

  const handleMinimize = () => {
    window.electron?.minimizeWindow();
  };

  const handleMaximize = () => {
    window.electron?.maximizeWindow();
  };

  const handleClose = () => {
    window.electron?.closeWindow();
  };

  // Don't show window controls in browser mode
  if (!isElectron) {
    return (
      <div
        style={{
          height: '32px',
          background: '#1a1a1a',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderBottom: '1px solid #2a2a2a',
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>
          GPX Speedometer Overlay - Demo Mode
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: '32px',
        background: '#1a1a1a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        WebkitAppRegion: 'drag',
        borderBottom: '1px solid #2a2a2a',
      } as React.CSSProperties}
    >
      <div style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>
        GPX Speedometer Overlay
      </div>

      <div
        style={{
          display: 'flex',
          gap: '8px',
          WebkitAppRegion: 'no-drag',
        } as React.CSSProperties}
      >
        <button
          onClick={handleMinimize}
          style={{
            width: '32px',
            height: '24px',
            background: 'transparent',
            color: '#ffffff',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#3a3a3a')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          −
        </button>
        <button
          onClick={handleMaximize}
          style={{
            width: '32px',
            height: '24px',
            background: 'transparent',
            color: '#ffffff',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#3a3a3a')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          □
        </button>
        <button
          onClick={handleClose}
          style={{
            width: '32px',
            height: '24px',
            background: 'transparent',
            color: '#ffffff',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#e74c3c')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default TitleBar;
