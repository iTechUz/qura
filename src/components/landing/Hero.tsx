import React from 'react';
import { Link } from 'react-router-dom';
import { DemoTournament } from '../../lib/demo';
import { score } from '../../lib/tournament';
import { Button } from '../ui';
import { Ball, useConfetti } from './fx';
import { Logo, scrollTo } from './shared';

// ---------------------------------------------------------------- Hero

export const Hero: React.FC<{ demo: DemoTournament; cta: string; hasTournament: boolean }> = ({ demo, cta, hasTournament }) => {
  const [kicks, setKicks] = React.useState(0);
  const { canvasRef, fire } = useConfetti();
  const final = demo.frames[demo.frames.length - 1];
  const results = final.flatMap(r => r.matches);
  const team = (id: string | null) => demo.teams.find(t => t.id === id);

  const kick = () => {
    setKicks(k => k + 1);
    window.setTimeout(() => fire(0.82, 0.18, 120), 650);
  };

  const ticker = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {results.map(m => {
        const [h, a] = score(m);
        return (
          <span key={m.id} className="flex items-center gap-3 whitespace-nowrap font-condensed text-[17px] font-bold uppercase tracking-wide">
            <Ball size={14} />
            <span className="text-white/85">{team(m.homeTeamId)?.name}</span>
            <span className="text-whistle tabular">{h}:{a}</span>
            <span className="text-white/85">{team(m.awayTeamId)?.name}</span>
          </span>
        );
      })}
    </div>
  );

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#04110a] text-white">
      {/* Night sky and floodlights */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,#123524_0%,#06180e_55%,#030b07_100%)]" />
      <div className="lights-on pointer-events-none absolute inset-0">
        {[{ left: '-6%', a: '-28deg' }, { left: '86%', a: '28deg' }].map(b => (
          <div key={b.left} className="beam absolute top-[-8%] h-[120%] w-[30%] opacity-70 mix-blend-screen" style={{ left: b.left, ['--beam-a' as string]: b.a, background: 'linear-gradient(180deg, rgba(255,250,220,.55) 0%, rgba(255,250,220,.08) 55%, transparent 80%)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', filter: 'blur(6px)' }} />
        ))}
        {[8, 92].map(x => (
          <div key={x} className="absolute top-[3%] flex gap-1.5" style={{ left: `${x}%`, transform: 'translateX(-50%)' }}>
            {Array.from({ length: 4 }, (_, i) => <span key={i} className="size-2.5 rounded-full bg-[#fffbe6] shadow-[0_0_18px_6px_rgba(255,248,210,.75)]" />)}
          </div>
        ))}
      </div>

      {/* Pitch in perspective */}
      <div className="pointer-events-none absolute inset-x-[-30%] bottom-[52px] h-[64%] [mask-image:linear-gradient(to_top,black_70%,transparent)]">
        <div className="pitch-3d absolute inset-0 overflow-hidden rounded-t-[40px]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #1F5C3A 0 9%, #184C30 9% 18%)' }}>
          <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-[4%] h-[92%] w-[92%]" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="3">
            <rect x="2" y="2" width="996" height="596" pathLength={1} className="chalk-draw" />
            <path d="M2 300H998" pathLength={1} className="chalk-draw" />
            <circle cx="500" cy="300" r="90" pathLength={1} className="chalk-draw" />
            <path d="M330 598V470H670V598M420 598V540H580V598" pathLength={1} className="chalk-draw" />
            <path d="M330 2V130H670V2M420 2V60H580V2" pathLength={1} className="chalk-draw" />
          </svg>
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_70%,rgba(255,255,230,.18),transparent)]" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-gradient-to-b from-[#04110a] via-[#04110a]/60 to-transparent" />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-30 h-full w-full" aria-hidden />

      <div className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-6 sm:px-10">
        <nav className="rise flex items-center justify-between py-6 sm:py-8" style={{ animationDelay: '1.2s' }} aria-label="Sahifa menyusi">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-6">
            <a href="#tablo" onClick={scrollTo('tablo')} className="hidden text-[15px] font-medium text-white/75 hover:text-white md:block">Jonli tablo</a>
            <a href="#qanday" onClick={scrollTo('qanday')} className="hidden text-[15px] font-medium text-white/75 hover:text-white md:block">Qanday ishlaydi</a>
            <a href="#savollar" onClick={scrollTo('savollar')} className="hidden text-[15px] font-medium text-white/75 hover:text-white md:block">Savollar</a>
            <Link to="/turnir"><Button variant="onDark">{hasTournament ? 'Turnirga kirish' : 'Ilovani ochish'}</Button></Link>
          </div>
        </nav>

        <div className="flex flex-1 flex-col items-center justify-center pb-40 pt-6 text-center sm:pb-48">
          <p className="rise mb-5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[14px] text-white/80 backdrop-blur" style={{ animationDelay: '1.5s' }}>
            O'quv markazlari uchun futbol turnirlari
          </p>
          <h1 className="font-wide font-extrabold uppercase leading-[0.86] tracking-[-0.03em]">
            <span className="slam block text-[clamp(34px,10vw,118px)] text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,.9)]" style={{ animationDelay: '1.55s' }}>Hushtakdan</span>
            <span className="slam block text-[clamp(28px,8vw,104px)] drop-shadow-[0_6px_30px_rgba(242,194,48,.35)]" style={{ animationDelay: '1.8s' }}>chempiongacha</span>
          </h1>
          <p className="rise mt-7 max-w-[36rem] text-[17px] leading-relaxed text-white/80 sm:text-[19px]" style={{ animationDelay: '2.1s' }}>
            Qura, jadval, natija va Telegram e'lonlari — hammasi bitta telefonda, maydon chetida.
          </p>
          <div className="rise mt-9 flex flex-col items-center gap-3 sm:flex-row" style={{ animationDelay: '2.3s' }}>
            <Link to="/turnir"><Button variant="whistle" size="lg" className="shadow-[0_0_40px_rgba(242,194,48,.45)]">{cta}</Button></Link>
            <a href="#tablo" onClick={scrollTo('tablo')}><Button variant="onDark" size="lg">Qanday o'ynalishini ko'rish</Button></a>
          </div>
        </div>
      </div>

      {/* The ball: rolls in, waits on the spot, can be kicked */}
      <div className="absolute bottom-[86px] left-1/2 z-20 -translate-x-1/2 sm:bottom-[96px]">
        <div className="roll-in">
          <span className="shadow-idle absolute -bottom-2 left-1/2 h-3 w-14 -translate-x-1/2 rounded-full bg-black/60 blur-[3px]" />
          <div className="ball-idle">
            <button key={kicks} onClick={kick} aria-label="To'pni tepish" className={`block rounded-full ${kicks ? 'kick' : ''}`}>
              <Ball size={62} className="drop-shadow-[0_8px_14px_rgba(0,0,0,.5)]" />
            </button>
          </div>
        </div>
      </div>

      {/* LED ticker */}
      <div className="led relative z-20 overflow-hidden border-y border-white/10 bg-black/70 py-3.5 backdrop-blur" aria-label="Namuna natijalar">
        <div className="marquee flex w-max">{ticker}{ticker}</div>
      </div>
    </section>
  );
};

