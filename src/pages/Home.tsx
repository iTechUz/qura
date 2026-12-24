import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pencil, Check } from 'lucide-react';
import { useTournamentStore } from '../store';
import { getTournamentStats, nextMatch, roundName, tournamentPhase } from '../lib/tournament';
import { Crest } from '../components/Crest';
import { MatchSheet } from '../components/MatchSheet';
import { Button, CardChip, PageHeader, Panel, SectionTitle } from '../components/ui';
import { Match } from '../types';

const FORMATS = [3, 5, 7, 11];

const CreateTournament: React.FC = () => {
  const initTournament = useTournamentStore(s => s.initTournament);
  const [name, setName] = React.useState('');
  const [players, setPlayers] = React.useState(5);

  return (
    <div className="mx-auto max-w-[560px] pt-4 lg:pt-12">
      <h1 className="font-wide text-[36px] sm:text-[46px] font-extrabold leading-[1.02] tracking-[-0.03em]">Yangi turnir</h1>
      <p className="mt-3 text-[16px] text-muted">
        Jamoalarni kiriting, qura tashlang va natijalarni maydon chetida telefondan yozib boring. Jadval, statistika va Telegram uchun e'lonlar o'zi tayyorlanadi.
      </p>
      <form
        className="mt-8 space-y-6 rounded-2xl border border-line bg-paper p-5 sm:p-6"
        onSubmit={e => {
          e.preventDefault();
          if (name.trim()) initTournament(name.trim(), players);
        }}
      >
        <label className="block">
          <span className="text-[14px] font-semibold">Turnir nomi</span>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Masalan, Qish kubogi 2026"
            className="mt-2 h-12 w-full rounded-lg border border-line bg-chalk px-4 text-[17px] font-semibold outline-none placeholder:font-normal placeholder:text-muted/70 focus:border-pitch"
            required
          />
        </label>
        <fieldset>
          <legend className="text-[14px] font-semibold">Har jamoada nechta o'yinchi</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {FORMATS.map(n => (
              <button
                key={n}
                type="button"
                aria-pressed={players === n}
                onClick={() => setPlayers(n)}
                className={`h-11 rounded-lg border text-[15px] font-bold ${players === n ? 'border-pitch bg-pitch text-white' : 'border-line bg-paper hover:border-muted/50'}`}
              >
                {n}×{n}
              </button>
            ))}
          </div>
        </fieldset>
        <Button type="submit" size="lg" className="w-full" disabled={!name.trim()}>Turnir yaratish</Button>
      </form>
    </div>
  );
};

const Stat: React.FC<{ value: React.ReactNode; label: React.ReactNode }> = ({ value, label }) => (
  <div className="rounded-xl border border-line bg-paper px-4 py-3.5">
    <p className="font-condensed tabular text-[30px] font-extrabold leading-none">{value}</p>
    <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">{label}</p>
  </div>
);

export const Home: React.FC = () => {
  const state = useTournamentStore();
  const { tournament, teams, rounds, renameTournament, deleteTournament } = state;
  const navigate = useNavigate();
  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [open, setOpen] = React.useState<{ match: Match; roundIdx: number } | null>(null);

  if (!tournament) return <CreateTournament />;

  const phase = tournamentPhase(state);
  const stats = getTournamentStats(rounds, teams);
  const upcoming = nextMatch(rounds);
  const totalMatches = Math.max(0, teams.length - 1);
  const teamName = (id?: string | null) => teams.find(t => t.id === id)?.name ?? '';

  const status = (() => {
    switch (phase.kind) {
      case 'squads':
        return teams.length < 2
          ? { text: 'Boshlash uchun kamida 2 ta jamoa kerak.', cta: 'Jamoalarni qo\'shish', to: '/teams' }
          : { text: `${phase.incomplete.length} ta jamoaning tarkibi to'liq emas.`, cta: 'Tarkiblarni to\'ldirish', to: '/teams' };
      case 'readyToDraw':
        return { text: `${teams.length} ta jamoa tayyor. Endi qura tashlash mumkin.`, cta: 'Qurani boshlash', to: '/bracket' };
      case 'playing':
        return { text: `${roundName(phase.roundIdx, teams.length)} ketmoqda. ${phase.remaining} ta o'yin qoldi.`, cta: 'Jadvalni ochish', to: '/bracket' };
      case 'roundDone':
        return { text: `${roundName(phase.roundIdx, teams.length)} tugadi. Keyingi bosqichni tuzing.`, cta: 'Keyingi bosqichga', to: '/bracket' };
      case 'finished':
        return { text: `Turnir yakunlandi. Chempion: ${teamName(phase.championId)}.`, cta: 'Telegramda e\'lon qilish', to: '/share' };
    }
  })();

  const saveTitle = () => {
    if (title.trim()) renameTournament(title.trim());
    setEditing(false);
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-8">
      <PageHeader
        title={editing ? (
          <span className="flex items-center gap-2">
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') setEditing(false); }}
              aria-label="Turnir nomi"
              className="w-full min-w-0 rounded-lg border border-line bg-paper px-3 py-1 outline-none focus:border-pitch"
            />
            <Button size="md" onClick={saveTitle} aria-label="Saqlash"><Check /></Button>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            {tournament.name}
            <button onClick={() => { setTitle(tournament.name); setEditing(true); }} aria-label="Nomini o'zgartirish" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink">
              <Pencil size={17} />
            </button>
          </span>
        )}
        description={status.text}
        actions={<Button size="lg" onClick={() => navigate(status.to)}>{status.cta}</Button>}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat value={<>{stats.matchesPlayed}<span className="text-muted text-[20px]"> / {totalMatches}</span></>} label="o'yin o'ynaldi" />
        <Stat value={teams.length} label="jamoa" />
        <Stat value={stats.totalGoals} label="gol" />
        <Stat value={stats.yellowCards + stats.redCards} label={<><CardChip color="yellow" /><CardChip color="red" />kartochka</>} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Panel className="p-5">
          <SectionTitle>Keyingi o'yin</SectionTitle>
          {upcoming ? (
            <div className="rounded-xl bg-chalk p-5">
              <p className="text-center text-[13px] font-semibold text-muted">{roundName(upcoming.roundIdx, teams.length)}</p>
              <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                {[upcoming.match.homeTeamId, upcoming.match.awayTeamId].map((id, i) => (
                  <div key={id ?? i} className={`flex flex-col items-center gap-2 text-[16px] font-bold ${i === 1 ? 'order-3' : ''}`}>
                    <Crest team={teams.find(t => t.id === id)} size={46} />
                    {teamName(id)}
                  </div>
                ))}
                <span className="order-2 font-condensed text-[22px] font-extrabold text-muted">vs</span>
              </div>
              <Button className="mt-5 w-full" onClick={() => setOpen(upcoming)}>Natija kiritish</Button>
            </div>
          ) : (
            <p className="rounded-xl bg-chalk px-5 py-8 text-center text-[14px] text-muted">
              {phase.kind === 'finished' ? 'Barcha o\'yinlar o\'ynaldi.' : phase.kind === 'roundDone' ? 'Bosqich tugadi. Jadvalda keyingi bosqichni tuzing.' : 'O\'yinlar qura tashlangandan keyin paydo bo\'ladi.'}
            </p>
          )}
        </Panel>

        <Panel className="p-5">
          <SectionTitle action={<Link to="/stats" className="text-[13px] font-semibold text-pitch hover:underline">Hammasi</Link>}>To'purarlar</SectionTitle>
          {stats.topScorers.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-muted">Gollar kiritilgach shu yerda ko'rinadi.</p>
          ) : (
            <ul className="divide-y divide-line">
              {stats.topScorers.slice(0, 5).map(p => (
                <li key={p.key} className="flex items-center gap-3 py-2.5">
                  <Crest team={teams.find(t => t.id === p.teamId)} size={22} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">{p.name}</p>
                    <p className="truncate text-[12px] text-muted">{teamName(p.teamId)}</p>
                  </div>
                  <b className="font-condensed tabular text-[22px] font-extrabold">{p.goals}</b>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[14px] font-bold">Turnirni o'chirish</p>
          <p className="text-[13px] text-muted">Jamoalar, natijalar va statistika butunlay o'chadi. Oldin Telegram bo'limida zaxira nusxa olib qo'yish mumkin.</p>
        </div>
        <Button
          variant="danger"
          onClick={() => {
            if (window.confirm(`"${tournament.name}" turniri butunlay o'chirilsinmi? Buni ortga qaytarib bo'lmaydi.`)) deleteTournament();
          }}
        >
          Turnirni o'chirish
        </Button>
      </section>

      {open && <MatchSheet match={open.match} roundIdx={open.roundIdx} onClose={() => setOpen(null)} />}
    </div>
  );
};
