import React from 'react';
import { Match, Round, Team, Tournament } from '../types';
import { getTournamentStats, roundLocative, roundName, score, totalRounds } from '../lib/tournament';
import { Crest } from './Crest';

export type PosterKind = 'match' | 'round' | 'champion';
export type PosterFormat = 'post' | 'story';

export const POSTER_SIZE: Record<PosterFormat, { w: number; h: number }> = {
  post: { w: 540, h: 675 },
  story: { w: 540, h: 960 },
};

interface Props {
  kind: PosterKind;
  format: PosterFormat;
  tournament: Tournament;
  teams: Team[];
  rounds: Round[];
  match?: { match: Match; roundIdx: number };
  roundIdx?: number;
  championId?: string;
}

const Frame: React.FC<{ format: PosterFormat; children: React.ReactNode; id?: string }> = ({ format, children, id }) => {
  const { w, h } = POSTER_SIZE[format];
  return (
    <div
      id={id}
      className="relative flex flex-col overflow-hidden text-white font-sans"
      style={{ width: w, height: h, backgroundImage: 'repeating-linear-gradient(90deg, #1F5C3A 0 68px, #184C30 68px 136px)', padding: format === 'story' ? '56px 40px 44px' : '40px 36px 32px' }}
    >
      <div className="pointer-events-none absolute inset-[14px] rounded-[10px] border-2 border-white/30" />
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
};

const Footer: React.FC<{ tournament: Tournament }> = ({ tournament }) => (
  <div className="mt-auto flex items-end justify-between pt-6 text-[14px]">
    <span className="max-w-[70%] truncate text-white/75">{tournament.name}</span>
    <span className="rotate-[4deg] rounded-lg bg-[#F2C230] px-3 py-1.5 text-[14px] font-extrabold text-[#17261D]">EduCup</span>
  </div>
);

export const Poster = React.forwardRef<HTMLDivElement, Props & { id?: string }>(({ kind, format, tournament, teams, rounds, match, roundIdx = 0, championId, id }, ref) => {
  const team = (tid?: string | null) => teams.find(t => t.id === tid);
  const story = format === 'story';

  if (kind === 'champion') {
    const champ = team(championId);
    const top = getTournamentStats(rounds, teams).topScorers[0];
    return (
      <div ref={ref}>
        <Frame format={format} id={id}>
          <p className="text-[16px] font-semibold text-white/80">{tournament.name}</p>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="grid size-[92px] place-items-center rounded-full bg-[#F2C230]">
              <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="#17261D" strokeWidth="1.8"><path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#fff" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 20h8M9 17h6v3H9z" /></svg>
            </div>
            <p className="mt-6 text-[20px] font-semibold text-white/80">Chempion</p>
            <div className="mt-3"><Crest team={champ} size={story ? 110 : 84} /></div>
            <h1 className="mt-4 font-wide font-extrabold leading-[0.95] tracking-[-0.03em]" style={{ fontSize: story ? 60 : 50 }}>{champ?.name}</h1>
            {top && <p className="mt-6 rounded-xl bg-white/12 px-4 py-2.5 text-[16px]">Eng ko'p gol: <b>{top.name}</b>, {top.goals}</p>}
          </div>
          <Footer tournament={tournament} />
        </Frame>
      </div>
    );
  }

  if (kind === 'round') {
    const round = rounds[roundIdx];
    const list = round?.matches.filter(m => m.awayTeamId) ?? [];
    return (
      <div ref={ref}>
        <Frame format={format} id={id}>
          <p className="text-[16px] font-semibold text-white/80">{tournament.name}</p>
          <h1 className={`${story ? 'mt-16' : 'mt-2'} font-wide font-extrabold leading-[0.95] tracking-[-0.03em]`} style={{ fontSize: story ? 56 : 44 }}>
            {roundName(roundIdx, teams.length)}<br />natijalari
          </h1>
          <div className={`flex flex-col ${story ? 'mt-10 gap-3' : 'mt-6 gap-2'}`}>
            {list.map(m => {
              const [h, a] = score(m);
              const done = m.status === 'finished';
              return (
                <div key={m.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl bg-white px-3 text-[#17261D]" style={{ height: story ? 64 : list.length > 4 ? 46 : 56 }}>
                  <span className={`flex min-w-0 items-center gap-2 text-[16px] font-bold ${done && m.winnerTeamId !== m.homeTeamId ? 'opacity-45' : ''}`}><Crest team={team(m.homeTeamId)} size={24} /><span className="truncate">{team(m.homeTeamId)?.name}</span></span>
                  <span className="font-condensed text-[26px] font-extrabold tabular">{done ? `${h}:${a}` : '—'}</span>
                  <span className={`flex min-w-0 items-center justify-end gap-2 text-[16px] font-bold ${done && m.winnerTeamId !== m.awayTeamId ? 'opacity-45' : ''}`}><span className="truncate">{team(m.awayTeamId)?.name}</span><Crest team={team(m.awayTeamId)} size={24} /></span>
                </div>
              );
            })}
          </div>
          <Footer tournament={tournament} />
        </Frame>
      </div>
    );
  }

  // Single match
  const m = match?.match;
  const rIdx = match?.roundIdx ?? 0;
  if (!m) return <div ref={ref} />;
  const [h, a] = score(m);
  const winner = team(m.winnerTeamId);
  const isFinal = rIdx === totalRounds(teams.length) - 1;
  const title = isFinal ? `${winner?.name} — chempion!` : `${winner?.name} ${roundLocative(roundName(rIdx + 1, teams.length))}!`;
  const scorers = (tid: string | null) => m.events.filter(e => e.type === 'goal' && e.teamId === tid && e.player);
  const lines = [...scorers(m.homeTeamId), ...scorers(m.awayTeamId)];
  const grouped = lines.reduce<Record<string, { n: number; team: string }>>((acc, e) => {
    const key = `${e.player}|${e.teamId}`;
    acc[key] = { n: (acc[key]?.n ?? 0) + 1, team: team(e.teamId)?.name ?? '' };
    return acc;
  }, {});

  return (
    <div ref={ref}>
      <Frame format={format} id={id}>
        <div className={story ? 'flex flex-1 flex-col justify-center' : ''}>
        <p className="text-[16px] font-semibold text-white/80">{roundName(rIdx, teams.length)}</p>
        <h1 className="mt-2 font-wide font-extrabold leading-[0.95] tracking-[-0.03em]" style={{ fontSize: story ? 58 : 46 }}>{title}</h1>
        <div className={`${story ? 'mt-10' : 'mt-7'} grid -rotate-2 grid-cols-[1fr_auto_1fr] items-center rounded-2xl bg-white px-4 py-5 text-center text-[#17261D] shadow-[0_6px_0_#17261D]`}>
          {[m.homeTeamId, m.awayTeamId].map((tid, i) => (
            <div key={tid ?? i} className={`flex flex-col items-center gap-2 text-[16px] font-bold leading-tight ${i === 1 ? 'order-3' : ''}`}>
              <Crest team={team(tid)} size={story ? 56 : 48} />{team(tid)?.name}
            </div>
          ))}
          <div className="order-2 px-2">
            <p className="font-condensed text-[50px] font-extrabold leading-none tabular">{h}:{a}</p>
            {m.penaltyWinnerId && <p className="mt-1 text-[13px] font-semibold text-[#69786E]">penaltida {team(m.penaltyWinnerId)?.name}</p>}
          </div>
        </div>
        {Object.keys(grouped).length > 0 && (
          <ul className={`${story ? 'mt-10' : 'mt-7'} space-y-1.5 text-[17px]`}>
            {Object.entries(grouped).slice(0, story ? 8 : 4).map(([key, v]) => (
              <li key={key}><b>{key.split('|')[0]}</b>{v.n > 1 ? ` ${v.n} gol` : ' gol'} <span className="text-white/60">({v.team})</span></li>
            ))}
          </ul>
        )}
        </div>
        <Footer tournament={tournament} />
      </Frame>
    </div>
  );
});
Poster.displayName = 'Poster';
