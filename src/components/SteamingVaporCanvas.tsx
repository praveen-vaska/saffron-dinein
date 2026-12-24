import { useEffect, useRef } from 'react';
import type { ResolvedTheme } from '../context/AppContext';

export type CulinarySceneFx =
  | 'biryani-steam'
  | 'grill-fire'
  | 'simmer-vapor'
  | 'hearth-glow';

interface SteamingVaporCanvasProps {
  theme: ResolvedTheme;
  scene?: CulinarySceneFx;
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
  color: string;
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
    if (warm) {
      g.addColorStop(0, 'rgba(255, 248, 232, 0.44)');
      g.addColorStop(0.36, 'rgba(255, 236, 200, 0.22)');
      g.addColorStop(0.7, 'rgba(255, 224, 180, 0.06)');
      g.addColorStop(1, 'rgba(255, 224, 180, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
      g.addColorStop(0.38, 'rgba(255, 250, 244, 0.24)');
      g.addColorStop(0.72, 'rgba(255, 246, 236, 0.06)');
      g.addColorStop(1, 'rgba(255, 246, 236, 0)');
    }
  } else {
    if (warm) {
      g.addColorStop(0, 'rgba(255, 234, 200, 0.4)');
      g.addColorStop(0.36, 'rgba(248, 208, 146, 0.18)');
      g.addColorStop(0.7, 'rgba(235, 184, 120, 0.05)');
      g.addColorStop(1, 'rgba(235, 184, 120, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 250, 244, 0.44)');
      g.addColorStop(0.38, 'rgba(255, 245, 232, 0.19)');
      g.addColorStop(0.72, 'rgba(255, 242, 226, 0.05)');
      g.addColorStop(1, 'rgba(255, 242, 226, 0)');
    }
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return off;
}

/**
 * Renders smooth radial-gradient rising steam mist and charcoal/saffron ember
 * sparks tuned per active macro hero reel scene.
 */
export function SteamingVaporCanvas({
  theme,
  scene = 'biryani-steam',
}: SteamingVaporCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<CulinarySceneFx>(scene);

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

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

    const getAnchor = () => {
      const current = sceneRef.current;
      if (current === 'biryani-steam') {
        return {
          cx: width < 640 ? width * 0.58 : width * 0.62,
          cy: width < 640 ? height * 0.52 : height * 0.45,
          spreadX: width * 0.16,
          sparkCount: 10,
        };
      }
      if (current === 'grill-fire') {
        return {
          cx: width * 0.5,
          cy: height * 0.58,
          spreadX: width * 0.34,
          sparkCount: 26,
        };
      }
      if (current === 'simmer-vapor') {
        return {
          cx: width * 0.64,
          cy: height * 0.48,
          spreadX: width * 0.2,
          sparkCount: 6,
        };
      }
      return {
        cx: width * 0.36,
        cy: height * 0.54,
        spreadX: width * 0.26,
        sparkCount: 14,
      };
    };

    const spawnVapor = (): VaporParticle => {
      const { cx, cy, spreadX } = getAnchor();
      const offset = (Math.random() - 0.5) * 2 * spreadX;
      return {
        x: cx + offset,
        y: cy + (Math.random() - 0.5) * 28,
        vx: (Math.random() - 0.5) * 8,
        vy: -(32 + Math.random() * 28),
        radius: 28 + Math.random() * 24,
        maxRadius: 96 + Math.random() * 72,
        life: 0,
        maxLife: 4.0 + Math.random() * 3.0,
        alphaMax: 0.32 + Math.random() * 0.18,
        wobbleAmp: 14 + Math.random() * 22,
        wobbleFreq: 0.75 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.35,
        warmTint: Math.random() > 0.42,
      };
    };

    const spawnSpark = (): EmberSpark => {
      const { cx, spreadX } = getAnchor();
      const isGrill = sceneRef.current === 'grill-fire';
      return {
        x: cx + (Math.random() - 0.5) * spreadX * 1.4,
        y: height * (isGrill ? 0.65 + Math.random() * 0.28 : 0.74 + Math.random() * 0.18),
        vx: (Math.random() - 0.5) * (isGrill ? 24 : 12),
        vy: -(isGrill ? 26 + Math.random() * 38 : 14 + Math.random() * 18),
        size: isGrill ? 1.5 + Math.random() * 2.4 : 1.3 + Math.random() * 1.8,
        life: 0,
        maxLife: 2.0 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.45 ? '#FFB347' : '#FF5A2C',
      };
    };

    const particles: VaporParticle[] = Array.from({ length: 42 }, spawnVapor);
    const sparks: EmberSpark[] = Array.from({ length: 24 }, spawnSpark);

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
          Math.cos(timeSec * 0.48 + p.phase) * 7;
        p.x += (p.vx + sway * 0.35) * dt;
        p.y += p.vy * (1 - progress * 0.26) * dt;
        p.radius += (p.maxRadius - p.radius) * Math.min(1, dt * 0.75);
        p.rotation += p.rotSpeed * dt;
      }

      const activeSparkLimit = getAnchor().sparkCount;
      for (let i = 0; i < sparks.length; i++) {
        if (i >= activeSparkLimit) continue;
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks[i] = spawnSpark();
          continue;
        }
        s.x += (s.vx + Math.sin(timeSec * 2.4 + s.phase) * 14) * dt;
        s.y += s.vy * dt;
      }
    };

    for (let i = 0; i < 160; i++) {
      step(0.035, i * 0.035);
    }

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const progress = p.life / p.maxLife;
        const fadeIn = Math.min(1, progress / 0.18);
        const fadeOut = Math.max(0, 1 - Math.pow((progress - 0.18) / 0.82, 1.35));
        const alpha = p.alphaMax * fadeIn * fadeOut;
        if (alpha <= 0.005) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const sprite = p.warmTint ? warmSprite : coolSprite;
        const w = p.radius * 2.2;
        const h = p.radius * 1.75;
        ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
        ctx.restore();
      }

      const activeSparkLimit = getAnchor().sparkCount;
      for (let i = 0; i < Math.min(sparks.length, activeSparkLimit); i++) {
        const s = sparks[i];
        const progress = s.life / s.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.85;
        if (alpha <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = '#FF6A14';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y + Math.sin(timeSec * 3.2 + s.phase) * 1.5, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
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
