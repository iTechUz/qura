import React from 'react';
import { RotateCcw } from 'lucide-react';
import { DemoTournament } from '../../lib/demo';
import { roundName } from '../../lib/tournament';
import { BracketView } from '../BracketView';
import { Crest } from '../Crest';
import { Match, Round } from '../../types';
import { FlipDigit, prefersReducedMotion, useConfetti, useInView } from './fx';
import { BRACKET_H, BRACKET_W, ScaleToFit } from './shared';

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

export const Scoreboard: React.FC<{ demo: DemoTournament }> = ({ demo }) => {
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

