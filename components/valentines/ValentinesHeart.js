// components/valentines/ValentinesHeart.jsx
'use client';

import React, { useRef, useState } from 'react';
import StarryBackground from './StarryBackground';
import FireworksCanvas from './FireworksCanvas';
import InteractiveButtons from './InteractiveButtons';
import MessageDisplay from './MessageDisplay';
import HeartCounter from './HeartCounter';
import ShootingStars from './ShootingStars';
import { MESSAGES, TIMING } from '../utils/constants';

/**
 * Main Valentine's Heart Component
 * Orchestrates all sub-components and manages application state
 * 
 * Features:
 * - 3D rotating heart with drag controls
 * - Starry animated background
 * - Interactive Yes/No buttons
 * - Emotional message progression
 * - Fireworks celebration
 * - Heart collection game
 * - Shooting stars effect
 */
export default function ValentinesHeart() {
  // UI State
  const [hearts, setHearts] = useState(0);
  const [clickCount, setClickCount] = useState(0);
  const [fireworksActive, setFireworksActive] = useState(false);
  const [message, setMessage] = useState('');
  const [messageOpacity, setMessageOpacity] = useState(0);
  const [yesButtonText, setYesButtonText] = useState("Yes! 💕");
  const [yesButtonStyle, setYesButtonStyle] = useState({
    transform: 'scale(1)',
    padding: '14px 34px',
    fontSize: 'clamp(1rem, 2.4vw, 1.15rem)'
  });
  const [noButtonVisible, setNoButtonVisible] = useState(true);
  const [noButtonOpacity, setNoButtonOpacity] = useState(1);
  const [noButtonPosition, setNoButtonPosition] = useState({
    position: 'relative',
    left: 'auto',
    top: 'auto'
  });
  const [showHeartCounter, setShowHeartCounter] = useState(false);

  // Refs for component communication
  const starryBackgroundRef = useRef(null);
  const fireworksCanvasRef = useRef(null);
  const fireworksIntervalRef = useRef(null);

  // Mouse/touch interaction refs
  const isDraggingRef = useRef(false);
  const previousMouseXRef = useRef(0);
  const userRotationYRef = useRef(0);
  const autoRotateRef = useRef(true);
  const mouseDownXRef = useRef(0);
  const mouseDownTimeRef = useRef(0);
  const touchStartXRef = useRef(0);
  const touchStartTimeRef = useRef(0);

  // Fireworks state
  const fireworksRef = useRef([]);
  const particlesRef = useRef([]);

  /**
   * Mouse/Touch Event Handlers for Heart Rotation
   */
  const handleMouseDown = (e) => {
    mouseDownXRef.current = e.clientX;
    mouseDownTimeRef.current = Date.now();
    previousMouseXRef.current = e.clientX;
    isDraggingRef.current = false;
  };

  const handleMouseMove = (e) => {
    // Detect if user is dragging (moved > 6px)
    if (mouseDownTimeRef.current && Math.abs(e.clientX - mouseDownXRef.current) > 6) {
      isDraggingRef.current = true;
      autoRotateRef.current = false;
    }

    // Apply rotation while dragging
    if (isDraggingRef.current) {
      const deltaX = e.clientX - previousMouseXRef.current;
      userRotationYRef.current += deltaX * 0.01;
      previousMouseXRef.current = e.clientX;
    }
  };

  const handleMouseUp = () => {
    // Resume auto-rotation after drag
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      autoRotateRef.current = true;
    }
    mouseDownTimeRef.current = 0;
  };

  const handleMouseLeave = () => {
    isDraggingRef.current = false;
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartTimeRef.current = Date.now();
      previousMouseXRef.current = e.touches[0].clientX;
      isDraggingRef.current = false;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 1) {
      // Detect drag
      if (!isDraggingRef.current && Math.abs(e.touches[0].clientX - touchStartXRef.current) > 6) {
        isDraggingRef.current = true;
        autoRotateRef.current = false;
      }
      
      // Apply rotation
      if (isDraggingRef.current) {
        const deltaX = e.touches[0].clientX - previousMouseXRef.current;
        userRotationYRef.current += deltaX * 0.01;
        previousMouseXRef.current = e.touches[0].clientX;
        e.preventDefault(); // Prevent scrolling
      }
    }
  };

  const handleTouchEnd = () => {
    // Resume auto-rotation after drag
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      autoRotateRef.current = true;
    }
    touchStartTimeRef.current = 0;
  };

  /**
   * Handle "Yes" button click
   * Triggers celebration: fireworks, heart glow, counter display
   */
  const handleYesClick = () => {
    // Fade out and hide No button
    setNoButtonOpacity(0);
    setTimeout(() => {
      setNoButtonVisible(false);
    }, 500);

    // Show success message
    setMessage(`
      <div style="font-size: clamp(1.5rem, 5vw, 2.5rem); margin-bottom: 15px;">
        YES! 💕
      </div>
      <div style="font-size: clamp(1rem, 3vw, 1.5rem);">
        You've just made this the most magical moment of my life!<br>
        I promise to cherish every second with you. ✨💖
      </div>
    `);
    setMessageOpacity(1);

    // Update Yes button appearance
    setYesButtonText('🥰 Best Decision Ever! 🥰');
    setYesButtonStyle({
      transform: 'scale(1)',
      padding: '20px 50px',
      fontSize: 'clamp(0.9rem, 2.5vw, 1.2rem)'
    });

    // Activate heart collection and fireworks
    setFireworksActive(true);
    setShowHeartCounter(true);

    // Launch fireworks continuously
    fireworksIntervalRef.current = setInterval(() => {
      if (fireworksCanvasRef.current?.launchFireworks) {
        fireworksCanvasRef.current.launchFireworks();
      }
    }, TIMING.fireworksInterval);

    // Stop fireworks after 6 seconds
    setTimeout(() => {
      if (fireworksIntervalRef.current) {
        clearInterval(fireworksIntervalRef.current);
      }
    }, TIMING.fireworksDuration);

    // Start heart celebration effect (pulsing glow)
    if (starryBackgroundRef.current?.startCelebration) {
      starryBackgroundRef.current.startCelebration();
    }
  };

  /**
   * Handle "No" button click
   * Shows emotional messages, grows Yes button, eventually moves No button
   */
  const handleNoClick = (e, buttonRef) => {
    e.preventDefault();

    if (clickCount < MESSAGES.length) {
      // Show next emotional message
      setMessage(MESSAGES[clickCount]);
      setMessageOpacity(1);

      // Fade out message after 3.5 seconds
      setTimeout(() => {
        setMessageOpacity(0);
      }, TIMING.messageFadeOut);

      const newCount = clickCount + 1;
      setClickCount(newCount);

      // Grow Yes button
      const currentSize = 1 + (newCount * 0.1);
      setYesButtonStyle(prev => ({
        ...prev,
        transform: `scale(${currentSize})`
      }));

      // After all messages, start moving No button
      if (newCount >= MESSAGES.length) {
        setTimeout(() => {
          moveNoButton(buttonRef);
        }, 100);
      }
    } else {
      // Continue moving No button and growing Yes button
      moveNoButton(buttonRef);
      const currentSize = 1 + ((clickCount + 1) * 0.08);
      setYesButtonStyle(prev => ({
        ...prev,
        transform: `scale(${currentSize})`
      }));
      setClickCount(clickCount + 1);
    }
  };

  /**
   * Move No button to random position on screen
   */
  const moveNoButton = (buttonRef) => {
    const button = buttonRef.current;
    if (!button) return;

    const maxX = window.innerWidth - button.offsetWidth - 40;
    const maxY = window.innerHeight - button.offsetHeight - 40;

    const randomX = 40 + Math.random() * Math.max(0, maxX - 40);
    const randomY = 40 + Math.random() * Math.max(0, maxY - 40);

    setNoButtonPosition({
      position: 'fixed',
      left: `${randomX}px`,
      top: `${randomY}px`,
      transition: 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)'
    });
  };

  /**
   * Handle No button mouse enter
   * Moves button if all messages have been shown
   */
  const handleNoMouseEnter = (buttonRef) => {
    if (clickCount >= MESSAGES.length) {
      moveNoButton(buttonRef);
    }
  };

  /**
   * Handle canvas click for heart collection
   * Only active after "Yes" is clicked
   */
  const handleCanvasClick = (e) => {
    if (e.target.tagName !== 'BUTTON' && fireworksActive) {
      setHearts(h => h + 1);
      createFloatingHeart(e.clientX, e.clientY);
    }
  };

  /**
   * Create floating heart animation at click position
   */
  const createFloatingHeart = (x, y) => {
    const heart = document.createElement('div');
    heart.textContent = '❤️';
    heart.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      font-size: 2rem;
      pointer-events: none;
      z-index: 10;
    `;
    document.body.appendChild(heart);

    const animation = heart.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.random() * 100 - 50}px, -150px) scale(0)`, opacity: 0 }
    ], {
      duration: 1500,
      easing: 'ease-out'
    });

    animation.onfinish = () => heart.remove();
  };

  return (
    <>
      {/* Global Styles */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,600&family=Poppins:wght@300;400;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          overflow: hidden;
          background: radial-gradient(1200px 600px at 10% 10%, rgba(255, 208, 216, 0.04), transparent),
            linear-gradient(180deg, #0f1022 0%, #221133 100%);
          color: #ffd6e0;
          position: relative;
          min-height: 100vh;
          font-family: 'Poppins', 'Segoe UI', Roboto, system-ui, -apple-system, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        @keyframes glow {
          from {
            text-shadow: 0 0 20px rgba(255, 8, 68, 0.8), 0 0 40px rgba(255, 8, 68, 0.4);
          }
          to {
            text-shadow: 0 0 30px rgba(255, 8, 68, 1), 0 0 60px rgba(255, 8, 68, 0.6);
          }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>

      {/* Shooting Stars Effect */}
      <ShootingStars />

      {/* 3D Starry Background with Heart */}
      <StarryBackground
        ref={starryBackgroundRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleCanvasClick}
        userRotationYRef={userRotationYRef}
        autoRotateRef={autoRotateRef}
      />

      {/* Fireworks Canvas */}
      <FireworksCanvas
        ref={fireworksCanvasRef}
        fireworksRef={fireworksRef}
        particlesRef={particlesRef}
      />

      {/* UI Overlay Container */}
      <div style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        padding: '2rem'
      }}>
        {/* Main Question */}
        <div 
          style={{
            pointerEvents: 'auto',
            position: 'relative',
            textAlign: 'center',
            color: '#ffd6e0',
            fontSize: 'clamp(1.5rem, 4.5vw, 2.4rem)',
            textShadow: '0 0 18px rgba(255, 8, 68, 0.6), 0 0 36px rgba(255, 8, 68, 0.25)',
            animation: 'glow 2.2s ease-in-out infinite alternate',
            fontWeight: 600,
            letterSpacing: '1px',
            zIndex: 10,
            maxWidth: '900px',
            marginBottom: '0.8rem',
            lineHeight: '1.05',
            fontFamily: "'Playfair Display', Georgia, serif"
          }}
        >
          Will you be my Valentine? ❤️
        </div>

        {/* Message Display */}
        <MessageDisplay message={message} opacity={messageOpacity} />

        {/* Interactive Buttons */}
        <InteractiveButtons
          onYesClick={handleYesClick}
          onNoClick={handleNoClick}
          onNoMouseEnter={handleNoMouseEnter}
          yesButtonText={yesButtonText}
          yesButtonStyle={yesButtonStyle}
          noButtonVisible={noButtonVisible}
          noButtonOpacity={noButtonOpacity}
          noButtonPosition={noButtonPosition}
        />
      </div>

      {/* Heart Collection Counter */}
      <HeartCounter show={showHeartCounter} count={hearts} />
    </>
  );
}