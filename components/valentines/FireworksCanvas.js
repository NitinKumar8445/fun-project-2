// components/valentines/FireworksCanvas.jsx
'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Firework } from '../utils/fireworksClasses';

/**
 * Canvas component for fireworks animations
 * Exposes launchFireworks method to parent
 */
const FireworksCanvas = forwardRef(({ fireworksRef, particlesRef }, ref) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  // Expose launch method to parent
  useImperativeHandle(ref, () => ({
    launchFireworks: () => {
      for (let i = 0; i < 2; i++) {
        fireworksRef.current.push(new Firework(
          Math.random() * window.innerWidth,
          window.innerHeight,
          Math.random() * window.innerWidth,
          Math.random() * window.innerHeight / 2
        ));
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // Resize canvas to match display size
    const resize = () => {
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      
      // Create fade trail effect
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';

      // Update and draw fireworks
      for (let i = fireworksRef.current.length - 1; i >= 0; i--) {
        fireworksRef.current[i].draw(ctx);
        fireworksRef.current[i].update(i, fireworksRef, particlesRef);
      }

      // Update and draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        particlesRef.current[i].draw(ctx);
        particlesRef.current[i].update(i, particlesRef);
      }
    };
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [fireworksRef, particlesRef]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 3
      }}
    />
  );
});

FireworksCanvas.displayName = 'FireworksCanvas';

export default FireworksCanvas;
