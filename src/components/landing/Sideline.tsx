import React from 'react';
import { DemoTournament } from '../../lib/demo';
import { Crest } from '../Crest';
import { BallIcon, CardChip } from '../ui';
import { prefersReducedMotion, useInView, useScrollProgress } from './fx';

export const PhoneMock: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
  const [a, b] = demo.teams;
  const events = [
    { min: "31'", icon: <BallIcon />, who: a.players[2], what: `${a.name}, gol. Pas: ${a.players[3]}` },
    { min: "24'", icon: <CardChip color="yellow" className="mx-[3px] !w-3 !h-4" />, who: b.players[1], what: `${b.name}, sariq kartochka` },
    { min: "9'", icon: <BallIcon />, who: a.players[0], what: `${a.name}, gol` },
  ];
  return (
    <div className="w-[300px] rounded-[44px] bg-ink p-[10px] shadow-[0_40px_80px_-20px_rgba(23,38,29,.55)]">
      <div className="overflow-hidden rounded-[36px] bg-chalk">
        <div className="px-5 pt-5 pb-5 text-white" style={{ backgroundImage: 'repeating-linear-gradient(90deg, var(--color-pitch) 0 50px, var(--color-turf) 50px 100px)' }}>
          <p className="text-center text-[12px] text-white/75">Chorak final</p>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center text-center">
            <div className="flex flex-col items-center gap-1.5 text-[13px] font-bold"><Crest team={a} size={38} />{a.name}</div>
            <div className="font-condensed tabular text-[46px] font-extrabold leading-none">2<span className="mx-1 text-[28px] opacity-50">:</span>0</div>
            <div className="flex flex-col items-center gap-1.5 text-[13px] font-bold"><Crest team={b} size={38} />{b.name}</div>
          </div>
        </div>
        <div className="space-y-2 px-4 py-4">
          <p className="text-[13px] font-bold">O'yin voqealari</p>
          {events.map(e => (
            <div key={e.min} className="flex items-center gap-2.5 rounded-xl bg-paper px-3 py-2.5">
              <span className="w-7 font-condensed text-[13px] font-bold text-muted">{e.min}</span>
              {e.icon}
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-medium">{e.who}</p>
                <p className="truncate text-[11px] text-muted">{e.what}</p>
              </div>
            </div>
          ))}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[['Gol', <BallIcon key="g" className="!size-4" />], ['Sariq', <CardChip key="y" color="yellow" />], ['Qizil', <CardChip key="r" color="red" />]].map(([label, icon]) => (
              <span key={label as string} className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#b8c2b9] py-2.5 text-[12px] font-semibold">{icon}{label}</span>
            ))}
          </div>
          <div className="pt-2 pb-1">
            <span className="block rounded-xl bg-pitch py-3 text-center text-[14px] font-bold text-white">Natijani saqlash</span>
          </div>
        </div>
      </div>
    </div>
  );
};


const TOASTS = [
  { icon: 'ball', title: "Gol! 31'", text: 'Pas: Bekzod Ergashev', pos: 'right-[-8px] top-[110px] sm:right-[-120px]' },
  { icon: 'yellow', title: "Sariq kartochka 24'", text: 'Lochinlar', pos: 'left-[-8px] top-[250px] sm:left-[-150px]' },
  { icon: 'score', title: 'Hisob 2:0', text: 'Jadval yangilandi', pos: 'right-[-8px] top-[400px] sm:right-[-110px]' },
] as const;

/** Bright daylight pitch with the coach's clipboard: result entry from the touchline */
export const Sideline: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
  const [ref, p] = useScrollProgress<HTMLDivElement>();
  const [viewRef, inView] = useInView<HTMLDivElement>(0.35);
  const tilt = prefersReducedMotion() ? 0 : (0.5 - p) * 30;
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => setStep(s => (s + 1) % (TOASTS.length + 2)), 1300);
    return () => window.clearInterval(id);
  }, [inView]);

  return (
    <section ref={ref} className="relative overflow-hidden" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #4aa35c 0 96px, #409552 96px 192px)' }}>
      {/* Touchline and corner arc */}
      <div className="pointer-events-none absolute inset-y-0 left-[8%] w-[6px] bg-white/85" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 left-[calc(8%-90px)] size-[180px] rounded-full border-[6px] border-white/85" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_20%,rgba(255,255,220,.35),transparent_70%)]" aria-hidden />

      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-16 px-6 py-24 sm:px-10 lg:grid-cols-2 lg:py-28">
        <div ref={viewRef} className="relative mx-auto [perspective:1200px]">
          <div style={{ transform: `rotateY(${tilt}deg) rotateX(${tilt * 0.25}deg)`, transition: 'transform .1s linear' }}>
            <PhoneMock demo={demo} />
          </div>
          {TOASTS.map((t, i) => (
            <div
              key={t.title}
              className={`absolute z-10 flex items-center gap-3 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-[0_16px_30px_-10px_rgba(0,0,0,.35)] backdrop-blur transition-all duration-500 ease-[cubic-bezier(.2,.9,.3,1.3)] ${t.pos} ${inView && step > i ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
            >
              <span className="grid size-9 place-items-center rounded-xl bg-chalk">
                {t.icon === 'ball' ? <BallIcon /> : t.icon === 'yellow' ? <CardChip color="yellow" className="!w-3 !h-4" /> : <span className="font-condensed text-[15px] font-extrabold text-pitch">2:0</span>}
              </span>
              <span>
                <b className="block text-[14px] leading-tight">{t.title}</b>
                <span className="text-[12px] text-muted">{t.text}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Clipboard */}
        <div className="relative mx-auto w-full max-w-[520px] rotate-[1.5deg]">
          <div className="absolute -top-5 left-1/2 z-10 h-10 w-36 -translate-x-1/2 rounded-xl bg-[linear-gradient(180deg,#d9dde0,#9aa3a8)] shadow-md" aria-hidden>
            <span className="absolute left-1/2 top-2 h-3 w-16 -translate-x-1/2 rounded-full bg-[#6c757b]" />
          </div>
          <div className="rounded-[22px] bg-[#7a5634] p-3 shadow-[0_40px_70px_-25px_rgba(0,0,0,.55)]">
            <div className="rounded-[14px] bg-paper px-7 pb-8 pt-10 sm:px-9" style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 31px, #e4ebe2 31px 32px)' }}>
              <h2 className="font-wide text-[32px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[40px]">Natija maydon chetida yoziladi</h2>
              <p className="mt-4 text-[16px] leading-[32px] text-muted">
                Daftar ham, Excel ham kerak emas. Gol bo'ldimi, kimni bosasiz, pas berganni belgilaysiz. Hisob gollardan o'zi chiqadi.
              </p>
              <ul className="mt-3 text-[16px] leading-[32px]">
                <li className="flex items-center gap-3"><BallIcon className="text-pitch" /><span><b>Gol va golli pas</b>, daqiqasi bilan</span></li>
                <li className="flex items-center gap-3"><CardChip color="yellow" className="!w-3 !h-4" /><span><b>Sariq va qizil kartochka</b></span></li>
                <li className="flex items-center gap-3"><span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-whistle text-[11px] font-bold">P</span><span><b>Penalti</b>, durangda g'olibni tanlaysiz</span></li>
              </ul>
              <p className="mt-4 font-hand text-[26px] leading-none text-card-red">✓ Telefon yetarli!</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
