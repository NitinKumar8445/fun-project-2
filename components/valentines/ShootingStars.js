// components/valentines/ShootingStars.jsx
'use client';

import { useEffect } from 'react';
import { TIMING } from '../utils/constants';

/**
 * Creates shooting star effects across the screen
 */
export default function ShootingStars() {
  useEffect(() => {
    const createShootingStar = () => {
      const star = document.createElement('div');
      star.style.cssText = `
        position: fixed;
        width: 2px;
        height: 2px;
        background: white;
        border-radius: 50%;
        box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.8);
        pointer-events: none;
        z-index: 0;
        left: ${Math.random() * window.innerWidth}px;
        top: ${Math.random() * window.innerHeight / 2}px;
      `;

      document.body.appendChild(star);

      const duration = 1000 + Math.random() * 1000;
      const distance = 200 + Math.random() * 300;

      const animation = star.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${distance}px, ${distance}px) scale(0)`, opacity: 0 }
      ], {
        duration: duration,
        easing: 'ease-out'
      });

      animation.onfinish = () => star.remove();
    };

    const interval = setInterval(createShootingStar, TIMING.shootingStarInterval);
    return () => clearInterval(interval);
  }, []);

  return null;
}