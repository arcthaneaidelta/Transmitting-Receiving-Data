import React, { useEffect, useRef } from 'react';

interface PacketParticle {
  lane: number;
  x: number;
  speed: number;
  width: number;
  hex: string;
  alpha: number;
}

const HEX_SAMPLES = ['A3', '1F', '08', '7C', '2B', '90', '44', '01', 'F2', '6D'];

export const HeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const laneCount = isMobile ? 5 : 8;
    const particleCount = isMobile ? 10 : 20;

    let pointerY = 0.5;
    const handleMouseMove = (e: MouseEvent) => {
      if (isMobile) return;
      pointerY = e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const particles: PacketParticle[] = Array.from({ length: particleCount }, (_, i) => ({
      lane: i % laneCount,
      x: Math.random() * 1400,
      speed: 0.4 + Math.random() * 0.9,
      width: 18 + Math.random() * 28,
      hex: HEX_SAMPLES[i % HEX_SAMPLES.length],
      alpha: 0.25 + Math.random() * 0.45,
    }));

    let rafId = 0;
    let phase = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle vertical reference grid
      ctx.strokeStyle = 'rgba(227, 231, 224, 0.7)';
      ctx.lineWidth = 1;
      for (let x = 80; x < w; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Horizontal communication pathways
      const laneSpacing = h / (laneCount + 1);
      for (let i = 1; i <= laneCount; i++) {
        const offset = isMobile ? 0 : (pointerY - 0.5) * 14 * ((i % 2 === 0 ? 1 : -1));
        const y = i * laneSpacing + offset;
        ctx.strokeStyle = 'rgba(120, 148, 135, 0.22)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Minimal waveform trace along middle lane
      if (!prefersReduced) phase += 0.015;
      ctx.beginPath();
      const midY = h * 0.55;
      for (let x = 0; x < w; x += 4) {
        const y = midY + Math.sin(x * 0.012 + phase) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(54, 93, 80, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Moving data packets
      ctx.font = '10px "JetBrains Mono", monospace';
      particles.forEach((p) => {
        if (!prefersReduced && !document.hidden) {
          p.x += p.speed;
          if (p.x > w + 60) p.x = -60;
        }
        const offset = isMobile ? 0 : (pointerY - 0.5) * 14 * (((p.lane + 1) % 2 === 0 ? 1 : -1));
        const y = (p.lane + 1) * laneSpacing + offset;

        ctx.fillStyle = `rgba(54, 93, 80, ${p.alpha * 0.35})`;
        ctx.fillRect(p.x, y - 3, p.width, 6);

        ctx.fillStyle = `rgba(54, 93, 80, ${p.alpha * 0.7})`;
        ctx.fillText(p.hex, p.x + p.width + 6, y + 3);
      });

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};
