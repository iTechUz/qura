import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { useTournamentStore } from '../store';
import { roundName, totalRounds, tournamentPhase } from '../lib/tournament';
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
  const description = (() => {
    switch (phase.kind) {
      case 'playing': return `${roundName(phase.roundIdx, teams.length)} ketmoqda. ${phase.remaining} ta o'yin qoldi. Natija kiritish uchun o'yinni bosing.`;
      case 'roundDone': return `${roundName(phase.roundIdx, teams.length)} tugadi. G'oliblar keyingi bosqichda juftlanadi.`;
      case 'finished': return 'Turnir yakunlandi. Natijani tuzatish kerak bo\'lsa, o\'yinni bosing.';
      default: return '';
    }
  })();

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <PageHeader
        title="Jadval"
        description={description}
        actions={
          <>
            <a href="#/screen" target="_blank" rel="noreferrer" className="hidden sm:block"><Button variant="secondary">Ekranga chiqarish</Button></a>
            {phase.kind === 'roundDone' && (
              <Button onClick={generateNextRound}>{roundName(phase.roundIdx + 1, teams.length)}ni tuzish</Button>
            )}
          </>
        }
      />

      {champion && (
        <div className="flex items-center gap-4 rounded-xl bg-ink px-5 py-4 text-white">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-whistle text-ink"><Trophy size={24} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-white/60">Chempion</p>
            <p className="flex items-center gap-2 truncate font-wide text-[24px] font-extrabold"><Crest team={champion} size={26} />{champion.name}</p>
          </div>
          <Link to="/share" className="hidden sm:block"><Button variant="whistle">Telegramda e'lon qilish</Button></Link>
        </div>
      )}

      <div className="relative overflow-x-auto rounded-2xl pitch-stripes p-5 sm:p-7">
        <div className="pointer-events-none absolute inset-3 rounded-lg border-2 border-white/30" />
        <div className="relative w-max">
          <BracketView rounds={rounds} teams={teams} onSelect={(match, roundIdx) => setOpen({ match, roundIdx })} />
        </div>
      </div>
      <p className="text-[13px] text-muted sm:hidden">Jadval kengroq bo'lsa, yon tomonga suring.</p>

      {open && <MatchSheet match={open.match} roundIdx={open.roundIdx} onClose={() => setOpen(null)} />}
    </div>
  );
};
