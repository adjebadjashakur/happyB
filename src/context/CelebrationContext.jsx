import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { usePrefersReducedMotion } from '../utils/motion.js';

const CelebrationContext = createContext(null);

const PALETTE_CONFETTI = ['#DE84A0', '#F5CCD8', '#C9A24B', '#EDD395', '#BE5375', '#FFF6E8', '#E89BB5'];
const PALETTE_HEARTS = ['#DE84A0', '#C9567B', '#F0A9C0', '#C9A24B', '#E984A2'];

function drawHeart(ctx, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.32);
  ctx.bezierCurveTo(0, -s * 0.25, -s * 0.9, -s * 0.2, -s * 0.85, s * 0.28);
  ctx.bezierCurveTo(-s * 0.8, s * 0.7, -s * 0.3, s * 1.05, 0, s * 1.28);
  ctx.bezierCurveTo(s * 0.3, s * 1.05, s * 0.8, s * 0.7, s * 0.85, s * 0.28);
  ctx.bezierCurveTo(s * 0.9, -s * 0.2, 0, -s * 0.25, 0, s * 0.32);
  ctx.closePath();
  ctx.fill();
}

export function CelebrationProvider({ children }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();

  const loop = useCallback((now) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }
    const ctx = canvas.getContext('2d');
    const dt = Math.min(0.04, (now - (lastTimeRef.current || now)) / 1000);
    lastTimeRef.current = now;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const list = particlesRef.current;

    for (let i = list.length - 1; i >= 0; i -= 1) {
      const p = list[i];
      p.age += dt;
      if (p.age >= p.life) {
        list.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.vx *= Math.pow(0.985, dt * 60);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.swayPhase += dt * p.swaySpeed;

      const lifeRatio = p.age / p.life;
      const alpha = lifeRatio > 0.72 ? (1 - lifeRatio) / 0.28 : 1;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(p.x + Math.sin(p.swayPhase) * p.sway, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.type === 'heart') {
        drawHeart(ctx, p.size);
      } else if (p.type === 'ribbon') {
        ctx.scale(1, Math.cos(p.age * 9 + p.swayPhase));
        ctx.fillRect(-p.size * 0.35, -p.size * 0.9, p.size * 0.7, p.size * 1.8);
      } else {
        // rectangle confetti avec effet 3D de bascule
        ctx.scale(1, Math.cos(p.age * 11 + p.swayPhase));
        ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
      }
      ctx.restore();
    }

    if (list.length > 0) {
      rafRef.current = window.requestAnimationFrame(loop);
    } else {
      rafRef.current = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current === null) {
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(loop);
    }
  }, [loop]);

  const pushParticles = useCallback(
    (items) => {
      if (reducedMotion) return;
      const list = particlesRef.current;
      for (const item of items) list.push(item);
      // Limite de sécurité pour préserver la fluidité sur mobile
      if (list.length > 420) list.splice(0, list.length - 420);
      startLoop();
    },
    [reducedMotion, startLoop],
  );

  const burstConfetti = useCallback(
    ({ x = 0.5, y = 0.35, count = 90, spread = Math.PI * 0.85, angle = -Math.PI / 2, power = 1 } = {}) => {
      const canvas = canvasRef.current;
      if (!canvas || reducedMotion) return;
      const w = canvas.width;
      const h = canvas.height;
      const items = [];
      for (let i = 0; i < count; i += 1) {
        const a = angle + (Math.random() - 0.5) * spread;
        const speed = (260 + Math.random() * 560) * power;
        items.push({
          type: Math.random() < 0.2 ? 'ribbon' : 'confetti',
          x: x * w + (Math.random() - 0.5) * 30,
          y: y * h,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          gravity: 780,
          size: 7 + Math.random() * 7,
          color: PALETTE_CONFETTI[Math.floor(Math.random() * PALETTE_CONFETTI.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          sway: 10 + Math.random() * 22,
          swaySpeed: 2 + Math.random() * 3,
          swayPhase: Math.random() * 6,
          age: 0,
          life: 2.6 + Math.random() * 1.8,
        });
      }
      pushParticles(items);
    },
    [pushParticles, reducedMotion],
  );

  const burstHearts = useCallback(
    ({ x = 0.5, y = 0.7, count = 8, radius = 90 } = {}) => {
      const canvas = canvasRef.current;
      if (!canvas || reducedMotion) return;
      const w = canvas.width;
      const h = canvas.height;
      const items = [];
      const total = Math.min(count, 28);
      for (let i = 0; i < total; i += 1) {
        items.push({
          type: 'heart',
          x: x * w + (Math.random() - 0.5) * radius,
          y: y * h + (Math.random() - 0.5) * 24,
          vx: (Math.random() - 0.5) * 110,
          vy: -(90 + Math.random() * 190),
          gravity: -30, // flottent légèrement vers le haut
          size: 8 + Math.random() * 9,
          color: PALETTE_HEARTS[Math.floor(Math.random() * PALETTE_HEARTS.length)],
          rot: (Math.random() - 0.5) * 0.5,
          vrot: (Math.random() - 0.5) * 1.2,
          sway: 8 + Math.random() * 14,
          swaySpeed: 2.4 + Math.random() * 2,
          swayPhase: Math.random() * 6,
          age: 0,
          life: 1.8 + Math.random() * 1.2,
        });
      }
      pushParticles(items);
    },
    [pushParticles, reducedMotion],
  );

  const celebrateBig = useCallback(() => {
    if (reducedMotion) return;
    burstConfetti({ x: 0.5, y: 0.6, count: 130, power: 1.15 });
    window.setTimeout(() => {
      burstConfetti({ x: 0.15, y: 0.75, angle: -Math.PI / 3, spread: 0.8, count: 70, power: 1.2 });
      burstConfetti({ x: 0.85, y: 0.75, angle: (-2 * Math.PI) / 3, spread: 0.8, count: 70, power: 1.2 });
    }, 220);
    burstHearts({ x: 0.5, y: 0.78, count: 18, radius: 220 });
  }, [burstConfetti, burstHearts, reducedMotion]);

  // Redimensionnement du canvas plein écran (coordonnées en pixels CSS)
  useEffect(() => {
    const applySize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    applySize();
    window.addEventListener('resize', applySize);
    return () => window.removeEventListener('resize', applySize);
  }, []);

  // Cœurs qui s'envolent au toucher, en quantité modérée (partout sur la page)
  useEffect(() => {
    const onPointerDown = (e) => {
      if (reducedMotion || e.button > 0) return;
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      burstHearts({ x, y, count: 3, radius: 22 });
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [burstHearts, reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const value = useMemo(
    () => ({ burstConfetti, burstHearts, celebrateBig }),
    [burstConfetti, burstHearts, celebrateBig],
  );

  return (
    <CelebrationContext.Provider value={value}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
      />
    </CelebrationContext.Provider>
  );
}

export function useCelebration() {
  const ctx = useContext(CelebrationContext);
  if (!ctx) throw new Error('useCelebration doit être utilisé dans <CelebrationProvider>');
  return ctx;
}
