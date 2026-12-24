import React from 'react';
import { Maximize, X } from 'lucide-react';
import { useTournamentStore } from '../store';
import { nextMatch, roundName, tournamentPhase } from '../lib/tournament';
import { BracketView } from '../components/BracketView';
import { Crest } from '../components/Crest';

/** Read-only view for a projector or TV; follows changes made in other tabs */
export const Screen: React.FC = () => {
  const state = useTournamentStore();
  const { tournament, teams, rounds } = state;
  const boxRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [fit, setFit] = React.useState({ scale: 1, w: 0, h: 0 });

  React.useLayoutEffect(() => {
    const fit = () => {
      const box = boxRef.current;
      const inner = innerRef.current;
      if (!box || !inner) return;
      const style = getComputedStyle(box);
      const availW = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const availH = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const w = inner.scrollWidth;
      const h = inner.scrollHeight;
      setFit({ scale: Math.min(1.6, availW / w, availH / h), w, h });
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [rounds, teams]);

  if (!tournament) return null;
  const phase = tournamentPhase(state);
  const upcoming = nextMatch(rounds);
  const team = (id?: string | null) => teams.find(t => t.id === id);
  const champion = phase.kind === 'finished' ? team(phase.championId) : undefined;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-turf text-white">
      <header className="flex shrink-0 items-center gap-4 px-8 py-5">
        <h1 className="font-wide text-[28px] font-extrabold tracking-[-0.02em]">{tournament.name}</h1>
        <span className="text-[16px] text-white/60">
          {phase.kind === 'playing' && roundName(phase.roundIdx, teams.length)}
          {phase.kind === 'roundDone' && `${roundName(phase.roundIdx, teams.length)} tugadi`}
          {phase.kind === 'finished' && 'Turnir yakunlandi'}
        </span>
        <span className="flex-1" />
        <button onClick={() => document.documentElement.requestFullscreen?.()} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[14px] text-white/70 hover:bg-white/10 hover:text-white">
          <Maximize size={16} />To'liq ekran
        </button>
        <button onClick={() => window.close()} aria-label="Yopish" className="grid size-10 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"><X size={20} /></button>
      </header>

      {(champion || upcoming) && (
        <section className="mx-8 shrink-0 rounded-2xl bg-pitch px-8 py-6">
          {champion ? (
            <div className="flex items-center justify-center gap-6">
              <span className="text-[22px] text-white/70">Chempion</span>
              <Crest team={champion} size={72} />
              <span className="font-wide text-[60px] font-extrabold leading-none tracking-[-0.03em]">{champion.name}</span>
            </div>
          ) : upcoming && (
            <>
              <p className="text-center text-[16px] font-semibold text-whistle">Navbatdagi o'yin, {roundName(upcoming.roundIdx, teams.length).toLowerCase()}</p>
              <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-8">
                <div className="flex items-center justify-end gap-5">
                  <span className="font-condensed text-[64px] font-extrabold leading-none">{team(upcoming.match.homeTeamId)?.name}</span>
                  <Crest team={team(upcoming.match.homeTeamId)} size={72} />
                </div>
                <span className="font-condensed text-[36px] font-extrabold text-white/50">vs</span>
                <div className="flex items-center gap-5">
                  <Crest team={team(upcoming.match.awayTeamId)} size={72} />
                  <span className="font-condensed text-[64px] font-extrabold leading-none">{team(upcoming.match.awayTeamId)?.name}</span>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      <div ref={boxRef} className="relative min-h-0 flex-1 overflow-hidden px-8 py-6">
        <div className="mx-auto" style={{ width: fit.w * fit.scale, height: fit.h * fit.scale }}>
          <div ref={innerRef} className="w-max origin-top-left" style={{ transform: `scale(${fit.scale})` }}>
            <BracketView rounds={rounds} teams={teams} tone="screen" />
          </div>
        </div>
      </div>
    </div>
  );
};
