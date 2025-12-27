// components/valentines/MessageDisplay.jsx
'use client';

/**
 * Displays emotional messages with fade in/out animation
 * @param {string} message - HTML content to display
 * @param {number} opacity - Opacity level (0-1)
 */
export default function MessageDisplay({ message, opacity }) {
  return (
    <div 
      style={{
        pointerEvents: 'auto',
        position: 'relative',
        fontSize: 'clamp(0.95rem, 2.8vw, 1.25rem)',
        textAlign: 'center',
        color: '#ffd6e0',
        opacity: opacity,
        transition: 'opacity 0.45s ease',
        maxWidth: '900px',
        textShadow: '0 0 12px rgba(255, 8, 68, 0.45)',
        lineHeight: '1.6',
        padding: '18px',
        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.01))',
        borderRadius: '14px',
        backdropFilter: 'blur(6px)',
        zIndex: 5
      }}
      dangerouslySetInnerHTML={{ __html: message }}
    />
  );
}