// components/valentines/InteractiveButtons.jsx
'use client';

import { useRef } from 'react';

/**
 * Yes and No buttons with interactive behaviors
 * @param {Function} onYesClick - Handler for Yes button
 * @param {Function} onNoClick - Handler for No button
 * @param {Function} onNoMouseEnter - Handler for No button hover
 * @param {string} yesButtonText - Text for Yes button
 * @param {object} yesButtonStyle - Style object for Yes button
 * @param {boolean} noButtonVisible - Whether No button is visible
 * @param {number} noButtonOpacity - Opacity for No button
 * @param {object} noButtonPosition - Position object for No button
 */
export default function InteractiveButtons({
  onYesClick,
  onNoClick,
  onNoMouseEnter,
  yesButtonText,
  yesButtonStyle,
  noButtonVisible,
  noButtonOpacity,
  noButtonPosition
}) {
  const noButtonRef = useRef(null);

  return (
    <div style={{
      pointerEvents: 'auto',
      display: 'flex',
      gap: '22px',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: '23.6rem',
      zIndex: 10
    }}>
      {/* Yes Button */}
      <button
        onClick={onYesClick}
        style={{
          ...yesButtonStyle,
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          borderRadius: '999px',
          fontWeight: 700,
          letterSpacing: '0.6px',
          boxShadow: '0 6px 22px rgba(0, 0, 0, 0.45)',
          transition: 'transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease',
          position: 'relative',
          overflow: 'hidden',
          minWidth: '140px',
          textAlign: 'center',
          WebkitTapHighlightColor: 'transparent',
          minHeight: '48px',
          background: 'linear-gradient(145deg, #ff0844, #d10036)',
          animation: 'pulse 2s infinite'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = `${yesButtonStyle.transform} translateY(-4px) scale(1.01)`;
          e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = yesButtonStyle.transform;
          e.currentTarget.style.boxShadow = '0 10px 38px rgba(255, 8, 68, 0.18), 0 3px 10px rgba(209, 0, 54, 0.12)';
        }}
      >
        {yesButtonText}
      </button>

      {/* No Button */}
      {noButtonVisible && (
        <button
          ref={noButtonRef}
          onClick={(e) => onNoClick(e, noButtonRef)}
          onMouseEnter={onNoMouseEnter}
          style={{
            ...noButtonPosition,
            color: 'white',
            border: 'none',
            padding: '14px 34px',
            fontSize: 'clamp(1rem, 2.4vw, 1.15rem)',
            cursor: 'pointer',
            borderRadius: '999px',
            fontWeight: 700,
            letterSpacing: '0.6px',
            boxShadow: '0 6px 22px rgba(0, 0, 0, 0.45)',
            minWidth: '140px',
            textAlign: 'center',
            WebkitTapHighlightColor: 'transparent',
            minHeight: '48px',
            background: 'linear-gradient(145deg, #6f6f78, #4f4f56)',
            opacity: noButtonOpacity,
            pointerEvents: noButtonOpacity === 0 ? 'none' : 'auto'
          }}
        >
          No
        </button>
      )}
    </div>
  );
}