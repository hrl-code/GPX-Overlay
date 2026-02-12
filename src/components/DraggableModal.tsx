import React, { useState, useRef, useEffect, ReactNode } from 'react';

interface DraggableModalProps {
  children: ReactNode;
  onClose: () => void;
  width?: string;
  maxHeight?: string;
  title: string;
  onReset?: () => void;
}

const DraggableModal: React.FC<DraggableModalProps> = ({
  children,
  onClose,
  width = '700px',
  maxHeight = '90vh',
  title,
  onReset,
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    // Don't start dragging if clicking on a button
    if ((e.target as HTMLElement).tagName === 'BUTTON') {
      return;
    }
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      
      const newX = e.clientX - dragStartRef.current.x;
      const newY = e.clientY - dragStartRef.current.y;

      // Get modal dimensions
      if (modalRef.current) {
        const rect = modalRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        // Constrain to viewport bounds
        const maxX = (viewportWidth - rect.width) / 2;
        const maxY = (viewportHeight - rect.height) / 2;
        const minX = -maxX;
        const minY = -maxY;

        setPosition({
          x: Math.max(minX, Math.min(maxX, newX)),
          y: Math.max(minY, Math.min(maxY, newY)),
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          width,
          maxHeight,
          background: '#222',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transform: `translate(${position.x}px, ${position.y}px)`,
          transition: isDragging ? 'none' : 'transform 0.2s ease',
        }}
      >
        {/* Header */}
        <div
          onMouseDown={handleHeaderMouseDown}
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #333',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
          }}
        >
          <h2 
            style={{ 
              fontSize: '20px', 
              fontWeight: 600, 
              color: '#fff',
            }}
          >
            {title}
          </h2>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {onReset && (
              <button
                onClick={onReset}
                style={{
                  padding: '8px 16px',
                  background: '#3a3a3a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Reset
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                width: '32px',
                height: '32px',
                background: 'transparent',
                color: '#aaa',
                border: 'none',
                fontSize: '28px',
                cursor: 'pointer',
                lineHeight: '1',
              }}
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        {children}
      </div>
    </div>
  );
};

export default DraggableModal;
