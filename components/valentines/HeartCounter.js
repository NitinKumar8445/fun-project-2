// components/valentines/HeartCounter.jsx
'use client';

/**
 * Displays the heart collection counter
 * @param {boolean} show - Whether to show the counter
 * @param {number} count - Number of hearts collected
 */
export default function HeartCounter({ show, count }) {
  if (!show) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        top: '18px',
        right: '18px',
        fontSize: '1.2rem',
        color: '#ff0844',
        textShadow: '0 0 8px rgba(255, 8, 68, 0.75)',
        opacity: 1,
        transition: 'opacity 0.5s',
        zIndex: 11,
        background: 'rgba(0, 0, 0, 0.18)',
        padding: '6px 10px',
        borderRadius: '12px',
        backdropFilter: 'blur(4px)'
      }}
    >
      Hearts Collected: <span>{count}</span>
    </div>
  );
}