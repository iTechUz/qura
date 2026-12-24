import React from 'react';
import { Match, Round, Team } from '../types';
import { Crest } from './Crest';
import { nextMatch, projectedRoundSizes, roundName, score } from '../lib/tournament';

interface Slot {
  key: string;
  match?: Match;
  /** Teams known for a round that is not generated yet */
  home?: Team;
  away?: Team;
}

interface Props {
  rounds: Round[];
  teams: Team[];
  onSelect?: (match: Match, roundIdx: number) => void;
  tone?: 'pitch' | 'screen';
}

const BOX_W = 214;
const BOX_H = 72;
const GAP_X = 58;
const GAP_Y = 22;
const HEAD = 52;

const winnerOf = (slot: Slot | undefined, teams: Team[]) =>
  slot?.match?.winnerTeamId ? teams.find(t => t.id === slot.match!.winnerTeamId) : undefined;

/** Every round of the bracket, with placeholders for rounds not generated yet */
const buildColumns = (rounds: Round[], teams: Team[]): Slot[][] => {
  const sizes = projectedRoundSizes(teams.length);
  const cols: Slot[][] = [];
  sizes.forEach((size, r) => {
    const real = rounds[r]?.matches;
    if (real) {
      cols.push(real.map(m => ({ key: m.id, match: m })));
      return;
    }
    const prev = cols[r - 1] ?? [];
    cols.push(Array.from({ length: size }, (_, i) => ({
      key: `p-${r}-${i}`,
      home: winnerOf(prev[i * 2], teams),
      away: winnerOf(prev[i * 2 + 1], teams),
    })));
  });
  return cols;
};

const Row: React.FC<{ team?: Team; goals?: number; state: 'win' | 'lose' | 'open'; note?: string; dark?: boolean }> = ({ team, goals, state, note, dark }) => (
  <div className={`flex h-[35px] items-center gap-2.5 px-3 ${state === 'lose' ? (dark ? 'text-white/40' : 'text-[#9aa59d]') : ''}`}>
    <Crest team={team} size={21} muted={state === 'lose'} />
    <span className={`flex-1 truncate text-[14px] ${team ? 'font-semibold' : `font-medium ${dark ? 'text-white/50' : 'text-muted'}`}`}>
      {team ? team.name : 'Aniqlanmagan'}
      {note && <span className={`ml-1.5 text-[11px] font-medium ${dark ? 'text-white/50' : 'text-muted'}`}>{note}</span>}
    </span>
    {goals !== undefined && <b className="font-condensed tabular text-[20px] font-extrabold">{goals}</b>}
  </div>
);

export const BracketView: React.FC<Props> = ({ rounds, teams, onSelect, tone = 'pitch' }) => {
  const cols = React.useMemo(() => buildColumns(rounds, teams), [rounds, teams]);
  const upcoming = nextMatch(rounds)?.match.id;
  const team = (id: string | null | undefined) => teams.find(t => t.id === id);

  // Vertical centres: round one evenly spaced, later rounds between their two feeders
  const centres: number[][] = [];
  cols.forEach((col, r) => {
    centres.push(col.map((_, i) => {
      if (r === 0) return HEAD + i * (BOX_H + GAP_Y) + BOX_H / 2;
      const prev = centres[r - 1];
      const a = prev[i * 2];
      const b = prev[i * 2 + 1] ?? a;
      return (a + b) / 2;
    }));
  });

  const width = cols.length * BOX_W + (cols.length - 1) * GAP_X;
  const height = HEAD + (cols[0]?.length ?? 0) * (BOX_H + GAP_Y) - GAP_Y;
  const x = (r: number) => r * (BOX_W + GAP_X);
  const line = tone === 'screen' ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.6)';

  return (
    <div className="relative" style={{ width, height }}>
      <svg className="absolute inset-0 pointer-events-none" width={width} height={height} aria-hidden>
        {cols.slice(1).map((col, ri) => col.map((_, i) => {
          const r = ri + 1;
          const y = centres[r][i];
          const x1 = x(r - 1) + BOX_W;
          const x2 = x(r);
          const mx = (x1 + x2) / 2;
          return [i * 2, i * 2 + 1].filter(k => centres[r - 1][k] !== undefined).map(k => (
            <path key={`${r}-${i}-${k}`} d={`M${x1} ${centres[r - 1][k]}H${mx}V${y}H${x2}`} fill="none" stroke={line} strokeWidth={2} strokeLinejoin="round" />
          ));
        }))}
      </svg>

      {cols.map((col, r) => {
        const real = rounds[r];
        const played = real ? real.matches.filter(m => m.status === 'finished').length : 0;
        const playable = real ? real.matches.filter(m => m.status !== 'bye').length : col.length;
        return (
          <div key={r} className="absolute top-0 text-white" style={{ left: x(r), width: BOX_W }}>
            <p className="text-[13px] font-bold">{roundName(r, teams.length)}</p>
            <p className="text-[12px] text-white/60">
              {!real ? 'Hali tuzilmagan' : played === playable ? 'Yakunlandi' : `${played} / ${playable} o'ynaldi`}
            </p>
          </div>
        );
      })}

      {cols.map((col, r) => col.map((slot, i) => {
        const top = centres[r][i] - BOX_H / 2;
        const style = { left: x(r), top, width: BOX_W, height: BOX_H };
        const m = slot.match;
        const isFinal = r === cols.length - 1;

        if (m && m.status === 'bye') {
          return (
            <div key={slot.key} className="absolute flex flex-col justify-center rounded-[7px] border border-dashed border-white/35 text-white" style={style}>
              <Row team={team(m.homeTeamId)} state="open" dark />
              <p className="px-3 text-[12px] text-white/60">O'yinsiz keyingi bosqichga</p>
            </div>
          );
        }

        if (!m) {
          return (
            <div key={slot.key} className={`absolute flex flex-col justify-center rounded-[7px] ${isFinal ? 'bg-ink text-white' : 'bg-paper/85 text-ink'}`} style={style}>
              <Row team={slot.home} state="open" dark={isFinal} />
              <div className={`h-px ${isFinal ? 'bg-white/12' : 'bg-line'}`} />
              <Row team={slot.away} state="open" dark={isFinal} />
            </div>
          );
        }

        const [h, a] = score(m);
        const done = m.status === 'finished';
        const rowState = (id: string | null) => (!done ? 'open' : m.winnerTeamId === id ? 'win' : 'lose');
        const isNext = m.id === upcoming;
        const pen = done && m.penaltyWinnerId ? 'pen.' : undefined;
        const dark = isFinal;
        const Tag = onSelect ? 'button' : 'div';
        return (
          <Tag
            key={slot.key}
            {...(onSelect ? { type: 'button' as const, onClick: () => onSelect(m, r), 'aria-label': `${team(m.homeTeamId)?.name} — ${team(m.awayTeamId)?.name}: natija` } : {})}
            className={`absolute flex flex-col justify-center rounded-[7px] text-left shadow-[0_2px_0_rgba(0,0,0,.18)] transition-transform ${dark ? 'bg-ink text-white' : 'bg-paper text-ink'} ${isNext ? 'outline-3 outline-whistle' : ''} ${onSelect ? 'hover:-translate-y-0.5' : ''}`}
            style={style}
          >
            {isNext && <span className="absolute -top-2.5 right-2.5 rounded-full bg-whistle px-2 py-0.5 text-[11px] font-bold text-ink">Navbatdagi</span>}
            <Row team={team(m.homeTeamId)} goals={done ? h : undefined} state={rowState(m.homeTeamId)} dark={dark} note={pen && m.penaltyWinnerId === m.homeTeamId ? pen : undefined} />
            <div className={`h-px ${dark ? 'bg-white/12' : 'bg-line'}`} />
            <Row team={team(m.awayTeamId)} goals={done ? a : undefined} state={rowState(m.awayTeamId)} dark={dark} note={pen && m.penaltyWinnerId === m.awayTeamId ? pen : undefined} />
          </Tag>
        );
      }))}
    </div>
  );
};
