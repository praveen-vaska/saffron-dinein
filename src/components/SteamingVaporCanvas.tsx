import { useEffect, useRef } from 'react';
import type { ResolvedTheme } from '../context/AppContext';

interface SteamingVaporCanvasProps {
  theme: ResolvedTheme;
}

interface VaporParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  alphaMax: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  warmTint: boolean;
}

interface EmberSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
}

function createRadialPuffSprite(warm: boolean, bright: boolean): HTMLCanvasElement {
  const size = 160;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 2, half, half, half);

  if (bright) {
    // Sunlit white-ivory vapor for light courtyard background
    if (warm) {
      g.addColorStop(0, 'rgba(255, 252, 246, 0.52)');
      g.addColorStop(0.35, 'rgba(255, 244, 224, 0.28)');
      g.addColorStop(0.7, 'rgba(255, 236, 208, 0.08)');
      g.addColorStop(1, 'rgba(255, 236, 208, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
      g.addColorStop(0.38, 'rgba(255, 251, 245, 0.26)');
      g.addColorStop(0.72, 'rgba(255, 248, 238, 0.07)');
      g.addColorStop(1, 'rgba(255, 248, 238, 0)');
    }
  } else {
    // Chiaroscuro warm ivory & saffron-lit mist for midnight hearth background
    if (warm) {
      g.addColorStop(0, 'rgba(255, 236, 204, 0.42)');
      g.addColorStop(0.36, 'rgba(248, 212, 152, 0.19)');
      g.addColorStop(0.7, 'rgba(235, 190, 130, 0.06)');
      g.addColorStop(1, 'rgba(235, 190, 130, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 250, 244, 0.46)');
      g.addColorStop(0.38, 'rgba(255, 246, 234, 0.20)');
      g.addColorStop(0.72, 'rgba(255, 242, 226, 0.06)');
      g.addColorStop(1, 'rgba(255, 242, 226, 0)');
    }
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return off;
}

/**
 * Renders smooth, organic radial-gradient steam puffs rising out of the copper
 * biryani handi (and warm ember motes in dark mode) with zero rectangular edges.
 */
export function SteamingVaporCanvas({ theme }: SteamingVaporCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isLight = theme === 'light';
    const coolSprite = createRadialPuffSprite(false, isLight);
    const warmSprite = createRadialPuffSprite(true, isLight);

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let width = 1280;
    let height = 720;

    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const getPotAnchor = () => {
      const mobile = width < 640;
      return {
        cx: mobile ? width * 0.62 : width * 0.645,
        cy: mobile ? height * 0.50 : height * 0.43,
        spreadX: mobile ? width * 0.14 : width * 0.11,
        riseHeight: height * 0.46,
      };
    };

    const spawnVapor = (): VaporParticle => {
      const { cx, cy, spreadX } = getPotAnchor();
      const offset = (Math.random() - 0.5) * 2 * spreadX;
      return {
        x: cx + offset,
        y: cy + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 6,
        vy: -(28 + Math.random() * 26),
        radius: 26 + Math.random() * 22,
        maxRadius: 96 + Math.random() * 68,
        life: 0,
        maxLife: 4.4 + Math.random() * 3.4,
        alphaMax: isLight ? 0.36 + Math.random() * 0.18 : 0.34 + Math.random() * 0.2,
        wobbleAmp: 12 + Math.random() * 20,
        wobbleFreq: 0.7 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.32,
        warmTint: Math.random() > 0.45,
      };
    };

    const spawnSpark = (): EmberSpark => {
      const { cx, spreadX } = getPotAnchor();
      return {
        x: cx + (Math.random() - 0.5) * spreadX * 1.4,
        y: height * (0.78 + Math.random() * 0.12),
        vx: (Math.random() - 0.5) * 10,
        vy: -(14 + Math.random() * 18),
        size: 1.4 + Math.random() * 2,
        life: 0,
        maxLife: 2.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const particles: VaporParticle[] = Array.from({ length: 42 }, spawnVapor);
    const sparks: EmberSpark[] = isLight ? [] : Array.from({ length: 10 }, spawnSpark);

    const step = (dt: number, timeSec: number) => {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles[i] = spawnVapor();
          continue;
        }
        const progress = p.life / p.maxLife;
        const sway =
          Math.sin(timeSec * p.wobbleFreq + p.phase) * p.wobbleAmp +
          Math.cos(timeSec * 0.45 + p.phase) * 7;
        p.x += (p.vx + sway * 0.35) * dt;
        p.y += p.vy * (1 - progress * 0.28) * dt;
        p.radius += (p.maxRadius - p.radius) * Math.min(1, dt * 0.72);
        p.rotation += p.rotSpeed * dt;
      }

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks[i] = spawnSpark();
          continue;
        }
        s.x += (s.vx + Math.sin(timeSec * 2 + s.phase) * 9) * dt;
        s.y += s.vy * dt;
      }
    };

    // Pre-warm steam column so lush rising mist is already present at first paint
    for (let i = 0; i < 180; i++) {
      step(0.035, i * 0.035);
    }

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const progress = p.life / p.maxLife;
        // Smooth bell curve opacity: zero at birth & death
        const fadeIn = Math.min(1, progress / 0.18);
        const fadeOut = Math.max(0, 1 - Math.pow((progress - 0.18) / 0.82, 1.35));
        const alpha = p.alphaMax * fadeIn * fadeOut;
        if (alpha <= 0.005) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const sprite = p.warmTint ? warmSprite : coolSprite;
        const w = p.radius * 2.15;
        const h = p.radius * 1.75;
        ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
        ctx.restore();
      }

      if (!isLight && sparks.length > 0) {
        for (const s of sparks) {
          const progress = s.life / s.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.8;
          if (alpha <= 0.02) continue;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#FFB347';
          ctx.shadowColor = '#FF7A18';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(s.x, s.y + Math.sin(timeSec * 3 + s.phase) * 1.5, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    renderFrame(0);
    if (reducedMotion) {
      return () => ro.disconnect();
    }

    let rafId = 0;
    let lastTs = performance.now();
    const loop = (now: number) => {
      if (!document.hidden) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        const sec = now / 1000;
        step(dt, sec);
        renderFrame(sec);
      } else {
        lastTs = now;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
}
