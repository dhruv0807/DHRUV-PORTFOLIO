import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface CustomCursorProps {
  hoveredObject: string | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  maxLife: number;
  life: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ hoveredObject }) => {
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isVisible = !matchMedia('(pointer:coarse), (prefers-reduced-motion:reduce)').matches;

  // Kinetic state
  const isClickingRef = useRef(false);
  const hoveredObjectRef = useRef(hoveredObject);
  hoveredObjectRef.current = hoveredObject;

  const mousePos = useRef({ x: -100, y: -100 });
  const prevMousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const velocity = useRef({ x: 0, y: 0, speed: 0, angle: 0 });
  const particles = useRef<Particle[]>([]);
  const ripples = useRef<Ripple[]>([]);

  useEffect(() => {
    if(matchMedia('(pointer:coarse), (prefers-reduced-motion:reduce)').matches)return;
    // Only show on fine pointer devices (desktop mouse)
    if (window.matchMedia('(pointer: coarse)').matches) return;


    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;

      // Spawn trail particles when moving
      const dx = mousePos.current.x - prevMousePos.current.x;
      const dy = mousePos.current.y - prevMousePos.current.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 12 && dist < 140) {
        const count = Math.min(3, Math.floor(dist / 6) + 1);
        for (let i = 0; i < count; i++) {
          const spread = (Math.random() - 0.5) * 6;
          const color = Math.random() > 0.4 ? '#6ee7d8' : '#f4a259';
          particles.current.push({
            x: mousePos.current.x + spread,
            y: mousePos.current.y + spread,
            vx: -dx * 0.15 + (Math.random() - 0.5) * 1.2,
            vy: -dy * 0.15 + (Math.random() - 0.5) * 1.2,
            size: Math.random() * 2.5 + 1.2,
            alpha: 0.85,
            color,
            maxLife: 22 + Math.random() * 12,
            life: 0
          });
        }
      }

      prevMousePos.current.x = e.clientX;
      prevMousePos.current.y = e.clientY;
    };

    const onMouseDown = (e: MouseEvent) => {
      isClickingRef.current = true;
      // Spawn expanding shockwave ripple
      ripples.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 4,
        maxRadius: 45,
        alpha: 0.9
      });

      // Burst of particles
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
        const speed = Math.random() * 3.5 + 2;
        particles.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.8 + 1.5,
          alpha: 1.0,
          color: i % 2 === 0 ? '#6ee7d8' : '#f4a259',
          maxLife: 30,
          life: 0
        });
      }
    };

    const onMouseUp = () => {
      isClickingRef.current = false;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    // Kinetic Animation Loop
    let animId: number;
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);

      if(!particles.current.length&&!ripples.current.length&&Math.abs(mousePos.current.x-ringPos.current.x)+Math.abs(mousePos.current.y-ringPos.current.y)<.05)return;
      // Smooth lerp for ring follower
      const isHovered = Boolean(hoveredObjectRef.current);
      const isClicking = isClickingRef.current;
      const ease = isHovered ? 0.24 : 0.18;
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * ease;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * ease;

      // Compute velocity for dynamic stretch
      const vx = mousePos.current.x - ringPos.current.x;
      const vy = mousePos.current.y - ringPos.current.y;
      const speed = Math.hypot(vx, vy);
      const angle = Math.atan2(vy, vx);

      velocity.current.speed = speed;
      velocity.current.angle = angle;

      // Update Dot
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${mousePos.current.x}px, ${mousePos.current.y}px, 0) translate(-50%, -50%) scale(${isClicking ? 0.7 : 1})`;
      }

      // Update Ring with Velocity Stretch and Rotation
      if (cursorRingRef.current) {
        if (isHovered) {
          cursorRingRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%) scale(${isClicking ? 0.95 : 1})`;
        } else {
          const stretch = Math.min(1.6, 1 + speed * 0.015);
          const squeeze = Math.max(0.65, 1 - speed * 0.008);
          cursorRingRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${stretch}, ${squeeze})`;
        }
      }

      // Render Canvas Spark Particles and Shockwave Ripples
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Ripples
      for (let i = ripples.current.length - 1; i >= 0; i--) {
        const r = ripples.current[i];
        r.radius += (r.maxRadius - r.radius) * 0.15;
        r.alpha *= 0.88;

        ctx.strokeStyle = `rgba(110, 231, 216, ${r.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(244, 162, 89, ${r.alpha * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 0.6, 0, Math.PI * 2);
        ctx.stroke();

        if (r.alpha < 0.02) {
          ripples.current.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        const progress = p.life / p.maxLife;
        const currentAlpha = p.alpha * (1 - progress);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = currentAlpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.5), 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife) {
          particles.current.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1.0;
      ctx.shadowBlur = 0;
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none">
      {/* Dynamic Particle & Ripple Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* High-Precision Center Quantum Dot */}
      <div
        ref={cursorDotRef}
        className={`fixed top-0 left-0 rounded-full transition-all duration-75 ${
          hoveredObject
            ? 'w-1.5 h-1.5 bg-[#f4a259] shadow-[0_0_10px_#f4a259]'
            : 'w-2 h-2 bg-[#6ee7d8] shadow-[0_0_10px_#6ee7d8]'
        }`}
        style={{ willChange: 'transform' }}
      />

      {/* Kinetic Dynamic Reticle / Interactive Capsule */}
      <div
        ref={cursorRingRef}
        className={`fixed top-0 left-0 transition-colors duration-200 flex items-center justify-center ${
          hoveredObject
            ? 'px-3.5 py-1.5 rounded-full bg-black/85 border border-[#6ee7d8] text-[11px] font-mono-code text-[#6ee7d8] whitespace-nowrap shadow-[0_0_20px_rgba(110,231,216,0.35)] backdrop-blur-md gap-2'
            : 'w-8 h-8 rounded-full border border-[#6ee7d8]/40 bg-[#6ee7d8]/[0.03] shadow-[0_0_12px_rgba(110,231,216,0.15)]'
        }`}
        style={{ willChange: 'transform' }}
      >
        {hoveredObject && (
          <>
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping shrink-0" />
            <span className="font-bold tracking-wider">{hoveredObject}</span>
          </>
        )}
      </div>
    </div>
  );
};
