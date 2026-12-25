import React from 'react';
import { Link } from 'react-router-dom';
import { GitFork, List as ListIcon, MonitorPlay, Trophy } from 'lucide-react';
import { useTournamentStore } from '../store';
import { nextMatch, roundName, score, totalRounds, tournamentPhase } from '../lib/tournament';
import { BracketView } from '../components/BracketView';
import { Crest } from '../components/Crest';
import { DrawCeremony } from '../components/DrawCeremony';
import { MatchSheet } from '../components/MatchSheet';
import { Button, PageHeader, Panel } from '../components/ui';
import { Match } from '../types';

export const Bracket: React.FC = () => {
  const state = useTournamentStore();
  const { tournament, teams, rounds, startTournament, generateNextRound } = state;
  const [drawing, setDrawing] = React.useState(false);
  const [open, setOpen] = React.useState<{ match: Match; roundIdx: number } | null>(null);
  const [view, setView] = React.useState<'list' | 'bracket'>(() => (window.matchMedia('(min-width: 1024px)').matches ? 'bracket' : 'list'));
  if (!tournament) return null;

  const phase = tournamentPhase(state);

  if (rounds.length === 0) {
    if (drawing) {
      return (
        <DrawCeremony
          teams={teams}
          onCancel={() => setDrawing(false)}
          onConfirm={order => { startTournament(order); setDrawing(false); }}
        />
      );
    }
    const ready = phase.kind === 'readyToDraw';
    const byes = 2 ** totalRounds(teams.length) - teams.length;
    return (
      <div className="mx-auto max-w-[760px] space-y-6">
        <PageHeader
          title="Qura"
          description={ready
            ? 'Jamoalar bittalab tortiladi va qaysi tartibda chiqsa, jadvalga aynan shunday tushadi. Qurani zalda katta ekranga chiqarib o\'tkazish mumkin.'
            : 'Qura tashlash uchun kamida 2 ta jamoa kerak va har birining tarkibi to\'liq bo\'lishi kerak.'}
        />
        <Panel className="grid grid-cols-3 divide-x divide-line">
          {[
            [teams.length, 'jamoa'],
            [`${tournament.playersPerTeam}×${tournament.playersPerTeam}`, 'format'],
            [Math.max(totalRounds(teams.length), 0), 'bosqich'],
          ].map(([v, l]) => (
            <div key={l as string} className="px-4 py-5 text-center">
              <p className="font-condensed tabular text-[30px] font-extrabold leading-none">{v}</p>
              <p className="mt-1 text-[13px] text-muted">{l}</p>
            </div>
          ))}
        </Panel>
        {ready && byes > 0 && (
          <p className="text-[14px] text-muted">
            Jamoalar soni juft darajaga to'g'ri kelmagani uchun {byes} ta jamoa birinchi bosqichda o'ynamasdan keyingi bosqichga o'tadi. Bu ham qura bilan aniqlanadi.
          </p>
        )}
        {phase.kind === 'squads' && phase.incomplete.length > 0 && (
          <Panel className="p-4">
            <p className="text-[14px] font-semibold">Tarkibi to'liq bo'lmagan jamoalar</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {phase.incomplete.map(t => (
                <li key={t.id} className="flex items-center gap-1.5 rounded-lg bg-chalk py-1 pl-1.5 pr-2.5 text-[14px]">
                  <Crest team={t} size={18} />{t.name}
                  <span className="text-muted">{t.players.length}/{tournament.playersPerTeam}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          {ready ? (
            <Button size="lg" onClick={() => setDrawing(true)}>Qurani boshlash</Button>
          ) : (
            <Link to="/teams"><Button size="lg" className="w-full">Jamoalarga o'tish</Button></Link>
          )}
        </div>
      </div>
    );
  }

  const champion = phase.kind === 'finished' ? teams.find(t => t.id === phase.championId) : undefined;
  const upcomingId = nextMatch(rounds)?.match.id;
  const team = (id?: string | null) => teams.find(t => t.id === id);
  const description = (() => {
    switch (phase.kind) {
      case 'playing': return `${roundName(phase.roundIdx, teams.length)}: ${phase.remaining} ta o'yin qoldi. O'yinni bosib natijasini kiriting.`;
      case 'roundDone': return `${roundName(phase.roundIdx, teams.length)} tugadi.`;
      case 'finished': return 'Turnir yakunlandi. Natijani tuzatish kerak bo\'lsa, o\'yinni bosing.';
      default: return '';
    }
  })();

  return (
    <div className="mx-auto max-w-[1280px] space-y-5">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-wide text-[30px] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[38px]">O'yinlar</h1>
          <p className="mt-2 text-[15px] text-muted">{description}</p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-line bg-paper p-1" role="tablist" aria-label="Ko'rinish">
            {(['list', 'bracket'] as const).map(v => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[14px] font-semibold ${view === v ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
                {v === 'list' ? <><ListIcon size={16} />Ro'yxat</> : <><GitFork size={16} />Jadval</>}
              </button>
            ))}
          </div>
          <a href="#/screen" target="_blank" rel="noreferrer" className="hidden lg:block"><Button variant="secondary"><MonitorPlay />Katta ekran</Button></a>
        </div>
      </header>

      {phase.kind === 'roundDone' && (
        <div className="flex flex-col gap-3 rounded-xl border-2 border-pitch bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[17px] font-bold">{roundName(phase.roundIdx, teams.length)} tugadi</p>
            <p className="text-[14px] text-muted">G'oliblar {roundName(phase.roundIdx + 1, teams.length).toLowerCase()}da juftlanadi. Tuzilgandan keyin natijalarni kiritishingiz mumkin.</p>
          </div>
          <Button size="lg" onClick={generateNextRound}>{roundName(phase.roundIdx + 1, teams.length)}ni tuzish</Button>
        </div>
      )}

      {champion && (
        <div className="flex items-center gap-4 rounded-xl bg-turf px-5 py-4 text-white">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-whistle text-ink"><Trophy size={24} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-white/60">Chempion</p>
            <p className="flex items-center gap-2 truncate font-wide text-[24px] font-extrabold"><Crest team={champion} size={26} />{champion.name}</p>
          </div>
          <Link to="/share" className="hidden sm:block"><Button variant="whistle">E'lon qilish</Button></Link>
        </div>
      )}

      {view === 'list' ? (
        <div className="space-y-7">
          {[...rounds].map((r, idx) => ({ r, idx })).reverse().map(({ r, idx }) => {
            const playable = r.matches.filter(m => m.status !== 'bye');
            const played = playable.filter(m => m.status === 'finished').length;
            return (
              <section key={idx}>
                <div className="mb-3 flex items-baseline justify-between">
                  <h2 className="text-[18px] font-bold">{roundName(idx, teams.length)}</h2>
                  <span className={`text-[13px] font-semibold ${played === playable.length ? 'text-pitch' : 'text-muted'}`}>
                    {played === playable.length ? 'Yakunlandi' : `${played} / ${playable.length} o'ynaldi`}
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {r.matches.map((m, i) => {
                    if (m.status === 'bye') {
                      return (
                        <div key={m.id} className="flex items-center gap-3 rounded-xl border border-dashed border-line px-4 py-3.5">
                          <Crest team={team(m.homeTeamId)} size={26} />
                          <div>
                            <p className="text-[15px] font-semibold">{team(m.homeTeamId)?.name}</p>
                            <p className="text-[13px] text-muted">O'yinsiz keyingi bosqichga o'tdi</p>
                          </div>
                        </div>
                      );
                    }
                    const [h, a] = score(m);
                    const done = m.status === 'finished';
                    const isNext = m.id === upcomingId;
                    const row = (id: string | null, goals: number) => {
                      const lost = done && m.winnerTeamId !== id;
                      return (
                        <div className={`flex items-center gap-3 ${lost ? 'text-muted' : ''}`}>
                          <Crest team={team(id)} size={26} muted={lost} />
                          <span className={`flex-1 truncate text-[16px] ${lost ? 'font-medium' : 'font-bold'}`}>
                            {team(id)?.name}
                            {done && m.penaltyWinnerId === id && <span className="ml-1.5 text-[12px] font-medium text-muted">penaltida</span>}
                          </span>
                          {done && <b className="font-condensed tabular text-[24px] font-extrabold">{goals}</b>}
                        </div>
                      );
                    };
                    return (
                      <button
                        key={m.id}
                        onClick={() => setOpen({ match: m, roundIdx: idx })}
                        className={`relative rounded-xl border bg-paper p-4 text-left transition-shadow hover:shadow-[0_6px_20px_-10px_rgba(23,38,29,.35)] ${isNext ? 'border-2 border-whistle' : 'border-line'}`}
                      >
                        <div className="mb-3 flex items-center justify-between text-[12.5px] font-semibold">
                          <span className="text-muted">{i + 1}-o'yin</span>
                          {isNext ? <span className="rounded-full bg-whistle px-2 py-0.5 text-ink">Navbatdagi</span>
                            : done ? <span className="text-pitch">Tugadi</span> : <span className="text-muted">Kutilmoqda</span>}
                        </div>
                        <div className="space-y-2.5">
                          {row(m.homeTeamId, h)}
                          {row(m.awayTeamId, a)}
                        </div>
                        <span className={`mt-4 flex h-10 items-center justify-center rounded-lg text-[14px] font-semibold ${done ? 'bg-chalk text-ink' : 'bg-pitch text-white'}`}>
                          {done ? 'Natijani tahrirlash' : 'Natijani kiritish'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <>
          <div className="relative overflow-x-auto rounded-2xl pitch-stripes p-5 sm:p-7">
            <div className="pointer-events-none absolute inset-3 rounded-lg border-2 border-white/30" />
            <div className="relative w-max">
              <BracketView rounds={rounds} teams={teams} onSelect={(match, roundIdx) => setOpen({ match, roundIdx })} />
            </div>
          </div>
          <p className="text-[13px] text-muted lg:hidden">Jadval kengroq bo'lsa, yon tomonga suring. Natija kiritish uchun o'yinni bosing.</p>
        </>
      )}

      {open && <MatchSheet match={open.match} roundIdx={open.roundIdx} onClose={() => setOpen(null)} />}
    </div>
  );
};
