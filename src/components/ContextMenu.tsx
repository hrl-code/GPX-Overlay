import React, { useEffect, useRef } from 'react';

interface ContextMenuOption {
  label: string;
  icon?: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

interface ContextMenuProps {
  x: number;
  y: number;
  options: ContextMenuOption[];
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, options, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  // Adjust position if menu would go off-screen
  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let adjustedX = x;
      let adjustedY = y;

      // Check if menu goes off right edge
      if (rect.right > viewportWidth) {
        adjustedX = viewportWidth - rect.width - 10;
      }

      // Check if menu goes off left edge
      if (adjustedX < 10) {
        adjustedX = 10;
      }

      // Check if menu goes off bottom edge
      if (rect.bottom > viewportHeight) {
        adjustedY = viewportHeight - rect.height - 10;
      }

      // Check if menu goes off top edge
      if (adjustedY < 10) {
        adjustedY = 10;
      }

      menuRef.current.style.left = `${adjustedX}px`;
      menuRef.current.style.top = `${adjustedY}px`;
    }
  }, [x, y]);

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: `${x}px`,
        top: `${y}px`,
        background: '#2a2a2a',
        border: '1px solid #3a3a3a',
        borderRadius: '6px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        minWidth: '180px',
        padding: '4px',
        zIndex: 10000,
      }}
    >
      {options.map((option, index) => {
        if (option.divider) {
          return (
            <div
              key={`divider-${index}`}
              style={{
                height: '1px',
                background: '#3a3a3a',
                margin: '4px 0',
              }}
            />
          );
        }

        return (
          <button
            key={index}
            onClick={() => {
              if (!option.disabled) {
                option.onClick();
                onClose();
              }
            }}
            disabled={option.disabled}
            style={{
              width: '100%',
              padding: '8px 12px',
              background: 'transparent',
              color: option.danger ? '#ff4444' : option.disabled ? '#666' : '#fff',
              border: 'none',
              borderRadius: '4px',
              fontSize: '13px',
              textAlign: 'left',
              cursor: option.disabled ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => {
              if (!option.disabled) {
                e.currentTarget.style.background = '#3a3a3a';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            {option.icon && <span style={{ fontSize: '16px' }}>{option.icon}</span>}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ContextMenu;
