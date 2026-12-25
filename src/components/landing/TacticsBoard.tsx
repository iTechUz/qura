import React from 'react';
import { useScrollProgress } from './fx';

const STEPS = [
  { minute: "0'", title: 'Jamoalar', text: 'Jamoa nomi, o\'yinchilar, sardor. Sinash uchun namuna jamoalar bor.' },
  { minute: "10'", title: 'Qura', text: 'Jamoalar bittalab tortiladi va jadvalga aynan shunday tushadi.' },
  { minute: "15'", title: 'O\'yinlar', text: 'Gol, pas va kartochka telefondan yoziladi. Hisob o\'zi chiqadi.' },
  { minute: "90'", title: 'Chempion', text: 'Jadval, to\'purarlar va kanal uchun rasm shu zahoti tayyor.' },
];

// Node positions on the board (viewBox 1000 x 440): a zig-zag like a passing move
const NODES = [
  { x: 110, y: 330 },
  { x: 370, y: 120 },
  { x: 630, y: 330 },
  { x: 890, y: 120 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Coach's chalkboard: the match day as a passing move, drawn as the page scrolls */
export const TacticsBoard: React.FC = () => {
  const [ref, p] = useScrollProgress<HTMLDivElement>();
  const t = clamp((p - 0.12) / 0.55);
  const seg = (i: number) => clamp(t * 3 - i);
  const reached = (i: number) => i === 0 ? t > 0.01 : seg(i - 1) >= 0.98;

  return (
    <section id="qanday" className="scroll-mt-20 bg-[#101813] py-20 sm:py-28">
      <div ref={ref} className="mx-auto max-w-[1240px] px-4 sm:px-10">
        {/* Wooden frame */}
        <div className="rounded-[30px] bg-[linear-gradient(135deg,#9a6a3f,#6b4424_45%,#8a5c35)] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] sm:p-4">
          <div
            className="relative overflow-hidden rounded-[20px] px-5 py-10 text-white sm:px-12 sm:py-14"
            style={{ background: 'radial-gradient(60% 50% at 30% 30%, rgba(255,255,255,.06), transparent 70%), radial-gradient(40% 40% at 80% 70%, rgba(255,255,255,.05), transparent 70%), #26352e' }}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-hand text-[48px] font-bold leading-none text-white/95 sm:text-[68px]">Turnir kuni: o'yin rejasi</h2>
              <p className="font-hand text-[24px] text-whistle/90 sm:text-[28px]">murabbiy uchun 4 qadam</p>
            </div>

            {/* Desktop: the move drawn on the board */}
            <div className="relative mt-10 hidden aspect-[1000/440] md:block">
              <svg viewBox="0 0 1000 440" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
                {/* Opponents */}
                {[[240, 250], [500, 220], [760, 230], [520, 400], [260, 70]].map(([x, y]) => (
                  <path key={`${x}-${y}`} d={`M${x - 12} ${y - 12}l24 24M${x + 12} ${y - 12}l-24 24`} stroke="rgba(255,255,255,.35)" strokeWidth="4" strokeLinecap="round" />
                ))}
                {NODES.slice(1).map((n, i) => {
                  const a = NODES[i];
                  const cx = (a.x + n.x) / 2;
                  const cy = Math.min(a.y, n.y) - 40 + (i % 2) * 80;
                  return (
                    <g key={i}>
                      <path d={`M${a.x + 40} ${a.y}Q${cx} ${cy} ${n.x - 40} ${n.y}`} pathLength={1} stroke="rgba(255,255,255,.85)" strokeWidth="4" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - seg(i)} style={{ filter: 'url(#chalk)' }} />
                      {seg(i) > 0.97 && <circle cx={n.x - 40} cy={n.y} r="7" fill="rgba(255,255,255,.85)" />}
                    </g>
                  );
                })}
                {NODES.map((n, i) => (
                  <circle key={i} cx={n.x} cy={n.y} r="38" stroke={reached(i) ? '#F2C230' : 'rgba(255,255,255,.55)'} strokeWidth="5" style={{ transition: 'stroke .4s', filter: 'url(#chalk)' }} />
                ))}
                <defs>
                  <filter id="chalk">
                    <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" result="n" />
                    <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
                  </filter>
                </defs>
              </svg>
              {NODES.map((n, i) => (
                <div key={i} className="absolute" style={{ left: `${n.x / 10}%`, top: `${(n.y / 440) * 100}%` }}>
                  <span className={`absolute left-0 top-0 grid size-[76px] -translate-x-1/2 -translate-y-1/2 place-items-center font-hand text-[30px] font-bold transition-colors duration-500 ${reached(i) ? 'text-whistle' : 'text-white/70'}`}>
                    {STEPS[i].minute}
                  </span>
                  <div className={`absolute left-0 w-[230px] -translate-x-1/2 text-center transition-all duration-500 ${n.y > 200 ? 'top-[52px]' : 'bottom-[52px]'} ${reached(i) ? 'opacity-100' : 'translate-y-2 opacity-30'}`}>
                    <p className="font-hand text-[32px] font-bold leading-none">{STEPS[i].title}</p>
                    <p className="mt-1.5 text-[14px] leading-snug text-white/75">{STEPS[i].text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Phones: a vertical move */}
            <ol className="relative mt-10 space-y-9 md:hidden">
              <span className="absolute left-[27px] top-6 bottom-6 w-0 border-l-[3px] border-dashed border-white/25" aria-hidden />
              <span className="absolute left-[27px] top-6 w-0 border-l-[3px] border-white/85 transition-[height] duration-200" style={{ height: `calc((100% - 48px) * ${t})` }} aria-hidden />
              {STEPS.map((s, i) => (
                <li key={s.minute} className="relative flex gap-5">
                  <span className={`relative z-10 grid size-14 shrink-0 place-items-center rounded-full border-[3px] bg-[#26352e] font-hand text-[22px] font-bold transition-colors duration-500 ${t >= i / 3 - 0.02 ? 'border-whistle text-whistle' : 'border-white/50 text-white/70'}`}>{s.minute}</span>
                  <div className="pt-1">
                    <p className="font-hand text-[30px] font-bold leading-none">{s.title}</p>
                    <p className="mt-1.5 text-[15px] leading-snug text-white/75">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Chalk tray */}
            <div className="absolute inset-x-8 bottom-0 h-2 rounded-t bg-black/25" aria-hidden />
            <span className="absolute bottom-2 right-16 h-2.5 w-12 rounded-full bg-white/80" aria-hidden />
            <span className="absolute bottom-2 right-32 h-2.5 w-8 rotate-6 rounded-full bg-whistle/80" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
};
