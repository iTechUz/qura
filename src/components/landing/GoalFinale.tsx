import React from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { Button } from '../ui';
import { Ball, prefersReducedMotion, useConfetti, useInView } from './fx';

// ---------------------------------------------------------------- Final shot

export const GoalFinale: React.FC<{ cta: string }> = ({ cta }) => {
  const [ref, inView] = useInView<HTMLDivElement>(0.45);
  const [shots, setShots] = React.useState(0);
  const [scored, setScored] = React.useState(false);
  const { canvasRef, fire } = useConfetti();
  const reduced = prefersReducedMotion();

  React.useEffect(() => {
    if (!inView) return;
    setScored(false);
    if (reduced) { setScored(true); return; }
    const t = window.setTimeout(() => { setScored(true); fire(0.62, 0.3, 220); }, 1100);
    return () => window.clearTimeout(t);
  }, [inView, shots, reduced, fire]);

  const playing = inView && !reduced;
  return (
    <section ref={ref} className="relative overflow-hidden bg-[#04110a] text-white">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-30 h-full w-full" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_10%,#1a4a30_0%,#04110a_70%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[45%]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #1F5C3A 0 80px, #184C30 80px 160px)', maskImage: 'linear-gradient(to top, black 40%, transparent)' }} />

      <div className="relative mx-auto max-w-[1240px] px-6 pt-20 pb-20 sm:px-10 lg:pt-24">
        {/* Goal */}
        <div className="relative mx-auto aspect-[3/1.15] w-full max-w-[720px]">
          <svg key={`net-${shots}`} viewBox="0 0 300 115" className={`absolute inset-0 h-full w-full ${playing ? 'net-bulge' : ''}`} aria-hidden>
            <defs>
              <pattern id="net" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <path d="M0 0H9M0 0V9" stroke="rgba(255,255,255,.28)" strokeWidth="1" />
              </pattern>
            </defs>
            <path d="M14 12H286L270 30H30z" fill="url(#net)" />
            <rect x="30" y="30" width="240" height="85" fill="url(#net)" />
            <path d="M14 12 30 30V115M286 12 270 30V115" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" fill="none" />
          </svg>
          <svg viewBox="0 0 300 115" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d="M8 115V8H292V115" fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" />
          </svg>
          {scored && (
            <p key={`gol-${shots}`} className="gol-pop absolute inset-0 grid place-items-center font-wide text-[64px] font-extrabold uppercase text-whistle drop-shadow-[0_8px_40px_rgba(242,194,48,.6)] sm:text-[120px]">Gol!</p>
          )}
        </div>

        {/* Ball on the spot */}
        <div className="relative mx-auto mt-10 h-24 w-24 sm:mt-14">
          <span className="absolute bottom-1 left-1/2 h-3 w-16 -translate-x-1/2 rounded-full bg-black/50 blur-[3px]" />
          <button
            key={`ball-${shots}`}
            onClick={() => setShots(s => s + 1)}
            aria-label="Yana bir zarba"
            className={`absolute inset-0 grid place-items-center ${playing ? 'shot' : ''}`}
            style={{ ['--shot-x' as string]: 'min(26vw, 200px)', ['--shot-y' as string]: 'max(-48vw, -330px)' }}
          >
            <Ball size={80} className="drop-shadow-[0_10px_16px_rgba(0,0,0,.5)]" />
          </button>
        </div>

        <div className="mt-10 flex flex-col items-center text-center">
          <h2 className="font-wide text-[40px] font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-[64px]">Birinchi hushtak sizdan</h2>
          <p className="mt-4 max-w-[30rem] text-[17px] text-white/70">Bir necha daqiqada jamoalar kiritiladi va birinchi qura tayyor bo'ladi.</p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <Link to="/turnir"><Button variant="whistle" size="lg" className="shadow-[0_0_40px_rgba(242,194,48,.45)]">{cta}</Button></Link>
            {!reduced && <Button variant="onDark" size="lg" onClick={() => setShots(s => s + 1)}><RotateCcw />Yana bir zarba</Button>}
          </div>
        </div>
      </div>
    </section>
  );
};

