import React from 'react';
import { Ball, prefersReducedMotion } from './fx';

/** Scales fixed-size content down to the width of its container */
export const ScaleToFit: React.FC<{ width: number; height: number; max?: number; children: React.ReactNode; className?: string }> = ({ width, height, max = 1, children, className = '' }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(max);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(max, el.clientWidth / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  return (
    <div ref={ref} className={`min-w-0 overflow-hidden ${className}`}>
      <div className="mx-auto" style={{ width: width * scale, height: height * scale }}>
        <div className="origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>{children}</div>
      </div>
    </div>
  );
};

export const BRACKET_W = 758;
export const BRACKET_H = 406;

export const Logo: React.FC = () => (
  <span className="flex items-center gap-2.5">
    <Ball size={28} />
    <span className="font-wide text-[22px] font-extrabold tracking-[-0.02em]">EduCup</span>
  </span>
);

export const scrollTo = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};

