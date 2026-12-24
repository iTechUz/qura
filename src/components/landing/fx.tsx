import React from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has scrolled into view */
export const useInView = <T extends Element>(threshold = 0.35): [React.RefObject<T>, boolean] => {
  const ref = React.useRef<T>(null);
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen];
};

/** 0 when the element's top reaches the bottom of the viewport, 1 when its bottom reaches the middle */
export const useScrollProgress = <T extends HTMLElement>(): [React.RefObject<T>, number] => {
  const ref = React.useRef<T>(null);
  const [p, setP] = React.useState(0);
  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = r.height + vh * 0.5;
      setP(Math.min(1, Math.max(0, (vh - r.top) / total)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return [ref, p];
};

/** Classic black-and-white ball */
export const Ball: React.FC<{ size?: number; className?: string; style?: React.CSSProperties }> = ({ size = 64, className = '', style }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} className={className} style={style} aria-hidden>
    <defs>
      <radialGradient id="ball-shade" cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="#fff" />
        <stop offset=".65" stopColor="#e9ece6" />
        <stop offset="1" stopColor="#9aa59d" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#ball-shade)" />
    <path d="M50 30 66 41.5 60 60.5H40L34 41.5z" fill="#17261D" />
    <path d="M50 30V12M66 41.5l17-6M60 60.5l11 15M40 60.5l-11 15M34 41.5l-17-6" stroke="#17261D" strokeWidth="2.6" fill="none" />
    <path d="M38 4.5 50 12l12-7.5M93 30 83 35.5l2 18M78 86l-7-10.5-17 4M22 86l7-10.5 17 4M7 30l10 5.5-2 18" stroke="#17261D" strokeWidth="2.6" fill="none" />
    <path d="M85 53.5 96 60M54 79.5 50 96M15 53.5 4 60" stroke="#17261D" strokeWidth="2.6" fill="none" />
    <circle cx="50" cy="50" r="48" fill="none" stroke="#17261D" strokeOpacity=".25" strokeWidth="2" />
  </svg>
);

interface Particle { x: number; y: number; vx: number; vy: number; r: number; c: string; rot: number; vr: number; w: number; h: number }

/** Canvas confetti; call fire() to burst from a point given in 0..1 of the canvas */
export const useConfetti = () => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const parts = React.useRef<Particle[]>([]);
  const raf = React.useRef(0);

  const loop = React.useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.current = parts.current.filter(p => p.y < cv.height / dpr + 40);
    for (const p of parts.current) {
      p.vy += 0.28;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.7)));
      ctx.restore();
    }
    raf.current = parts.current.length ? requestAnimationFrame(loop) : 0;
  }, []);

  const fire = React.useCallback((fx = 0.5, fy = 0.5, count = 160) => {
    const cv = canvasRef.current;
    if (!cv || prefersReducedMotion()) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    const colors = ['#F2C230', '#FFFFFF', '#2F9E44', '#D8412F', '#F7E08A'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 4 + Math.random() * 11;
      parts.current.push({
        x: fx * w, y: fy * h,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 7,
        r: 0, c: colors[i % colors.length],
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        w: 6 + Math.random() * 6, h: 9 + Math.random() * 8,
      });
    }
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  }, [loop]);

  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { canvasRef, fire };
};

/** Scoreboard digit that flips when its value changes */
export const FlipDigit: React.FC<{ value: React.ReactNode; className?: string }> = ({ value, className = '' }) => (
  <span className={`relative inline-grid place-items-center [perspective:300px] ${className}`}>
    <span key={String(value)} className="animate-flip block">{value}</span>
  </span>
);
