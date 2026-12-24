import React from 'react';
import { Link } from 'react-router-dom';
import { MonitorPlay, Plus, RotateCcw } from 'lucide-react';
import { useTournamentStore } from '../store';
import { buildDemo, DemoTournament } from '../lib/demo';
import { roundName, score } from '../lib/tournament';
import { BracketView } from '../components/BracketView';
import { Crest } from '../components/Crest';
import { Poster } from '../components/Poster';
import { BallIcon, Button, CardChip } from '../components/ui';
import { Ball, FlipDigit, prefersReducedMotion, useConfetti, useInView, useScrollProgress } from '../components/landing/fx';
import { Match, Round } from '../types';

/** Scales fixed-size content down to the width of its container */
const ScaleToFit: React.FC<{ width: number; height: number; max?: number; children: React.ReactNode; className?: string }> = ({ width, height, max = 1, children, className = '' }) => {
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

const BRACKET_W = 758;
const BRACKET_H = 406;

const Logo: React.FC = () => (
  <span className="flex items-center gap-2.5">
    <Ball size={28} />
    <span className="font-wide text-[22px] font-extrabold tracking-[-0.02em]">EduCup</span>
  </span>
);

const scrollTo = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};

// ---------------------------------------------------------------- Hero

const Hero: React.FC<{ demo: DemoTournament; cta: string; hasTournament: boolean }> = ({ demo, cta, hasTournament }) => {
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

// ---------------------------------------------------------------- Live scoreboard

interface Replay { match: Match; roundIdx: number }

const replaysOf = (frames: Round[][]): Replay[] =>
  frames.slice(1).map((rounds, i) => {
    const prev = frames[i];
    for (let r = 0; r < rounds.length; r++) {
      const m = rounds[r].matches.find(x => x.status === 'finished' && prev[r]?.matches.find(y => y.id === x.id)?.status !== 'finished');
      if (m) return { match: m, roundIdx: r };
    }
    return { match: rounds[0].matches[0], roundIdx: 0 };
  });

const Scoreboard: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const replays = React.useMemo(() => replaysOf(demo.frames), [demo]);
  const last = replays.length - 1;
  const reduced = prefersReducedMotion();
  const [idx, setIdx] = React.useState(reduced ? last : 0);
  const [minute, setMinute] = React.useState(reduced ? 90 : 0);
  const [frame, setFrame] = React.useState(reduced ? demo.frames.length - 1 : 0);
  const [goalKey, setGoalKey] = React.useState(0);
  const [run, setRun] = React.useState(0);
  const { canvasRef, fire } = useConfetti();

  React.useEffect(() => {
    if (!inView || reduced) return;
    let i = 0;
    let m = 0;
    let timer = 0;
    setIdx(0); setMinute(0); setFrame(0);
    const goalsAt = (r: Replay) => r.match.events.filter(e => e.type === 'goal').map(e => e.minute ?? 0);
    const tick = () => {
      const prevM = m;
      m = Math.min(90, m + 3);
      setMinute(m);
      if (goalsAt(replays[i]).some(g => g > prevM && g <= m)) setGoalKey(k => k + 1);
      if (m < 90) { timer = window.setTimeout(tick, 45); return; }
      timer = window.setTimeout(() => {
        setFrame(i + 1);
        if (i === last) { fire(0.5, 0.3, 200); return; }
        i++; m = 0;
        timer = window.setTimeout(() => { setIdx(i); setMinute(0); timer = window.setTimeout(tick, 400); }, 900);
      }, 900);
    };
    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
  }, [inView, run, replays, last, reduced, fire]);

  const { match, roundIdx } = replays[idx];
  const team = (id: string | null) => demo.teams.find(t => t.id === id);
  const shown = match.events.filter(e => e.type === 'goal' && (e.minute ?? 0) <= minute);
  const h = shown.filter(e => e.teamId === match.homeTeamId).length;
  const a = shown.filter(e => e.teamId === match.awayTeamId).length;
  const lastGoal = shown[shown.length - 1];
  const ended = minute >= 90;
  const champion = frame === demo.frames.length - 1 ? team(demo.frames[frame][demo.frames[frame].length - 1].matches[0].winnerTeamId ?? null) : undefined;

  return (
    <section id="tablo" ref={ref} className="relative scroll-mt-4 overflow-hidden bg-[#04110a] text-white">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-30 h-full w-full" aria-hidden />
      <div className="mx-auto max-w-[1240px] px-6 py-24 sm:px-10 lg:py-28">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="max-w-[16ch] font-wide text-[38px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-[54px]">Turnir o'zi o'ynab beradi</h2>
            <p className="mt-4 max-w-[38rem] text-[17px] leading-relaxed text-white/70">
              Natija kiritilishi bilan tablo, jadval va to'purarlar yangilanadi. Zaldagi katta ekranda ham xuddi shunday ko'rinadi.
            </p>
          </div>
          {frame === demo.frames.length - 1 && !reduced && (
            <button onClick={() => setRun(r => r + 1)} className="flex items-center gap-2 justify-self-start rounded-lg border border-white/20 px-4 py-2.5 text-[14px] font-semibold text-white/80 hover:bg-white/10 hover:text-white lg:justify-self-end">
              <RotateCcw size={16} />Qaytadan o'ynatish
            </button>
          )}
        </div>

        {/* Scoreboard */}
        <div className="led relative mt-12 overflow-hidden rounded-2xl border border-white/10 bg-black px-5 py-6 shadow-[0_0_80px_rgba(31,92,58,.35)] sm:px-10 sm:py-8" aria-live="polite">
          <div className="flex items-center justify-between font-condensed text-[15px] font-bold uppercase tracking-[0.08em] text-white/60 sm:text-[17px]">
            <span>{champion ? 'Turnir yakunlandi' : roundName(roundIdx, demo.teams.length)}</span>
            <span className={`flex items-center gap-2 ${ended ? 'text-white/60' : 'text-whistle'}`}>
              {!ended && <span className="size-2 animate-pulse rounded-full bg-card-red" />}
              {ended ? (match.penaltyWinnerId ? 'Penaltilar' : 'O\'yin tugadi') : `${minute}'`}
            </span>
          </div>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-8">
            <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:justify-end sm:text-right">
              <span className="order-2 min-w-0 max-w-full break-words font-condensed text-[clamp(15px,4.4vw,40px)] font-extrabold uppercase leading-none sm:order-1">{team(match.homeTeamId)?.name}</span>
              <span className="order-1 sm:order-2"><Crest team={team(match.homeTeamId)} size={48} /></span>
            </div>
            <div className="flex items-center gap-2 font-condensed text-[clamp(48px,14vw,110px)] font-extrabold leading-none tabular text-whistle">
              <span className="grid w-[0.65em] place-items-center rounded-lg bg-white/[.06]"><FlipDigit value={h} /></span>
              <span className="text-white/30">:</span>
              <span className="grid w-[0.65em] place-items-center rounded-lg bg-white/[.06]"><FlipDigit value={a} /></span>
            </div>
            <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
              <Crest team={team(match.awayTeamId)} size={48} />
              <span className="min-w-0 max-w-full break-words font-condensed text-[clamp(15px,4.4vw,40px)] font-extrabold uppercase leading-none">{team(match.awayTeamId)?.name}</span>
            </div>
          </div>
          <p className="mt-5 min-h-6 text-center text-[14px] text-white/60 sm:text-[15px]">
            {champion ? <>Chempion: <b className="text-whistle">{champion.name}</b></>
              : ended && match.penaltyWinnerId ? <>Penaltida g'alaba: <b className="text-white">{team(match.penaltyWinnerId)?.name}</b></>
              : lastGoal ? <>{lastGoal.minute}' gol: <b className="text-white">{lastGoal.player}</b></> : 'O\'yin boshlandi'}
          </p>
          {goalKey > 0 && !ended && (
            <div key={goalKey} className="flash pointer-events-none absolute inset-0 grid place-items-center bg-whistle/90">
              <span className="gol-pop font-wide text-[72px] font-extrabold uppercase text-ink sm:text-[140px]">Gol!</span>
            </div>
          )}
        </div>

        {/* Jumbotron bracket */}
        <div className="mt-6 rounded-2xl border-[10px] border-[#0b1a11] bg-turf p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] sm:p-7">
          <ScaleToFit width={BRACKET_W} height={BRACKET_H}>
            <BracketView rounds={demo.frames[frame]} teams={demo.teams} tone="screen" />
          </ScaleToFit>
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------- Match day timeline (scroll-driven ball)

const MINUTES = [
  { minute: "0'", title: 'Jamoalar', text: 'Jamoa nomi, o\'yinchilar va sardor. Sinash uchun namuna jamoalar bor.' },
  { minute: "10'", title: 'Qura', text: 'Jamoalar bittalab tortiladi. Qanday chiqsa, jadvalga aynan shunday tushadi.' },
  { minute: "15'–80'", title: 'O\'yinlar', text: 'Gol, pas va kartochkani maydon chetida telefondan yozasiz. Hisob o\'zi chiqadi.' },
  { minute: "90'", title: 'Chempion', text: 'Jadval, to\'purarlar va kanal uchun rasm shu zahoti tayyor.' },
];

const Timeline: React.FC = () => {
  const [ref, p] = useScrollProgress<HTMLDivElement>();
  const t = Math.min(1, Math.max(0, (p - 0.15) / 0.6));
  return (
    <section id="qanday" className="scroll-mt-4 bg-chalk">
      <div ref={ref} className="mx-auto max-w-[1240px] px-6 py-24 sm:px-10 lg:py-32">
        <h2 className="max-w-[20ch] font-wide text-[38px] font-extrabold leading-[1] tracking-[-0.03em] sm:text-[54px]">Turnir kuni, daqiqama-daqiqa</h2>

        {/* Desktop: the ball travels along a pitch strip as you scroll */}
        <div className="relative mt-16 hidden h-24 rounded-full pitch-stripes md:block">
          <div className="absolute inset-x-10 top-1/2 border-t-2 border-dashed border-white/50" />
          <div className="absolute inset-y-0 left-10 rounded-full bg-whistle/25" style={{ width: `calc((100% - 80px) * ${t})` }} />
          {MINUTES.map((m, i) => (
            <span key={m.minute} className={`absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] transition-colors duration-300 ${t >= i / 3 - 0.001 ? 'border-whistle bg-whistle' : 'border-white/60 bg-pitch'}`} style={{ left: `calc(40px + (100% - 80px) * ${i / 3})` }} />
          ))}
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `calc(40px + (100% - 80px) * ${t})` }}>
            <Ball size={56} style={{ transform: `rotate(${t * 1080}deg)` }} className="drop-shadow-[0_6px_10px_rgba(0,0,0,.35)]" />
          </div>
        </div>

        <ol className="mt-10 grid gap-10 md:grid-cols-4 md:gap-6">
          {MINUTES.map((m, i) => {
            const on = t >= i / 3 - 0.001;
            return (
              <li key={m.minute} className={`relative border-l-2 pl-5 transition-all duration-500 md:border-l-0 md:pl-0 ${on ? 'border-pitch opacity-100' : 'border-line md:opacity-40'}`}>
                <p className={`font-condensed tabular text-[56px] font-extrabold leading-none transition-colors duration-500 ${on ? 'text-pitch' : 'text-muted'}`}>{m.minute}</p>
                <h3 className="mt-3 text-[19px] font-bold">{m.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------- Phone + posters

const PhoneMock: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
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

const Showcase: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
  const [phoneRef, p] = useScrollProgress<HTMLDivElement>();
  const [fanRef, fanned] = useInView<HTMLDivElement>(0.35);
  const final = demo.frames[demo.frames.length - 1];
  const finalMatch = final[final.length - 1].matches[0];
  const champ = finalMatch.winnerTeamId;
  const tilt = (0.5 - p) * 36;
  const cards = [
    { kind: 'round' as const, roundIdx: 0, rot: -14, x: -150 },
    { kind: 'champion' as const, roundIdx: 0, rot: 12, x: 150 },
    { kind: 'match' as const, roundIdx: 0, rot: 0, x: 0 },
  ];

  return (
    <>
      <section className="overflow-hidden border-y border-line bg-paper">
        <div ref={phoneRef} className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 px-6 py-24 sm:px-10 lg:grid-cols-2 lg:py-28">
          <div className="order-2 flex justify-center [perspective:1200px] lg:order-1">
            <div style={{ transform: prefersReducedMotion() ? undefined : `rotateY(${tilt}deg) rotateX(${tilt * 0.25}deg)`, transition: 'transform .1s linear' }}>
              <PhoneMock demo={demo} />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">Natija maydon chetida yoziladi</h2>
            <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">
              Daftar ham, Excel ham kerak emas. Gol bo'ldimi, kimni bosasiz, pas berganni belgilaysiz. Hisob gollardan o'zi chiqadi.
            </p>
            <ul className="mt-8 space-y-4 text-[16px]">
              <li className="flex gap-3"><BallIcon className="mt-0.5 text-pitch" /><span><b>Gol va golli pas</b>, daqiqasi bilan</span></li>
              <li className="flex gap-3"><CardChip color="yellow" className="mt-1 !w-3 !h-4" /><span><b>Sariq va qizil kartochka</b>, intizom statistikasi uchun</span></li>
              <li className="flex gap-3"><span className="mt-1 grid size-[18px] shrink-0 place-items-center rounded-full bg-whistle text-[11px] font-bold">P</span><span><b>Penalti</b>, durang bo'lsa g'olibni tanlaysiz</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-chalk">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-6 py-24 sm:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:py-32">
          <div>
            <h2 className="font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">Kanal uchun rasm o'zi tayyorlanadi</h2>
            <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted">
              Har bir o'yin, bosqich va chempion uchun post va story. Bir bosishda Telegramga ulashasiz, ota-onalar natijani shu zahoti ko'radi.
            </p>
          </div>
          <div ref={fanRef} className="relative mx-auto h-[420px] w-full max-w-[560px] sm:h-[500px]">
            {cards.map((c, i) => (
              <div
                key={c.kind}
                className="absolute left-1/2 top-1/2 overflow-hidden rounded-[18px] shadow-[0_30px_60px_-20px_rgba(23,38,29,.55)] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.3,1)] hover:z-20"
                style={{
                  width: 216, height: 384,
                  zIndex: i,
                  transitionDelay: `${i * 90}ms`,
                  transform: fanned
                    ? `translate(calc(-50% + ${c.x}px), -50%) rotate(${c.rot}deg) scale(${c.kind === 'match' ? 1.08 : 0.92})`
                    : 'translate(-50%, -40%) rotate(0deg) scale(.85)',
                }}
              >
                <div style={{ transform: 'scale(0.4)', transformOrigin: 'top left' }}>
                  <Poster kind={c.kind} format="story" tournament={demo.tournament} teams={demo.teams} rounds={final} match={{ match: finalMatch, roundIdx: final.length - 1 }} roundIdx={c.roundIdx} championId={champ} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

// ---------------------------------------------------------------- Rules, FAQ

const FACTS = [
  ['2 dan 16 tagacha jamoa', 'Jamoalar soni toq bo\'lsa ham jadval adolatli: o\'yinsiz o\'tish faqat birinchi bosqichda bo\'ladi.'],
  ['Durang bo\'lsa, penalti', 'Penaltida kim yutganini belgilaysiz, keyingi bosqich g\'olib bilan tuziladi.'],
  ['Xato kiritilsa, tuzatiladi', 'Natijani keyin o\'zgartirish mumkin. G\'olib almashsa, keyingi bosqichlar o\'zi qayta tuziladi.'],
  ['Ma\'lumot sizda qoladi', 'Hammasi brauzeringizda saqlanadi. Zaxira nusxa va Excel uchun fayl bir tugmada olinadi.'],
];

const FAQ = [
  ['Pullikmi?', 'Yo\'q, EduCup bepul. Ro\'yxatdan o\'tish ham shart emas.'],
  ['Ma\'lumotlar qayerda saqlanadi?', 'Turnirni ochgan qurilmangiz brauzerida. Boshqa qurilmaga o\'tish uchun Telegram bo\'limidan zaxira nusxa olib, o\'sha yerda tiklaysiz.'],
  ['Telefonda ishlaydimi?', 'Ha. Natija kiritish aynan telefonda, maydon chetida turib ishlatishga mo\'ljallangan.'],
  ['Qurani zalda ko\'rsatsa bo\'ladimi?', 'Ha. "Ekranga chiqarish" proyektor yoki televizor uchun alohida oyna ochadi va boshqa oynada kiritilgan natijalarni o\'zi ko\'rsatib boradi.'],
];

// ---------------------------------------------------------------- Final shot

const GoalFinale: React.FC<{ cta: string }> = ({ cta }) => {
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

// ---------------------------------------------------------------- Page

export const Landing: React.FC = () => {
  const hasTournament = useTournamentStore(s => !!s.tournament);
  const demo = React.useMemo(buildDemo, []);
  const cta = hasTournament ? 'Turnirni davom ettirish' : 'Turnir yaratish';

  return (
    <div className="bg-chalk text-ink">
      <Hero demo={demo} cta={cta} hasTournament={hasTournament} />
      <Scoreboard demo={demo} />
      <Timeline />
      <Showcase demo={demo} />

      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-12 px-6 py-24 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <div>
            <MonitorPlay className="text-whistle" size={30} />
            <h2 className="mt-5 font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">Adolatli jadval, tushunarli qoidalar</h2>
          </div>
          <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {FACTS.map(([title, text]) => (
              <div key={title} className="border-t-2 border-whistle pt-5">
                <dt className="text-[19px] font-bold">{title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-white/65">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="savollar" className="scroll-mt-4 bg-paper">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-6 py-24 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <h2 className="font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">Ko'p beriladigan savollar</h2>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus size={20} className="shrink-0 text-muted transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <GoalFinale cta={cta} />

      <footer className="border-t border-white/10 bg-[#04110a] text-white/60">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-6 py-8 text-[14px] sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <span className="text-white"><Logo /></span>
          <span>O'quv markazlari uchun futbol turnirlari</span>
        </div>
      </footer>
    </div>
  );
};
