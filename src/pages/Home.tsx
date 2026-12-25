import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Download, Pencil, Upload } from 'lucide-react';
import { useTournamentStore } from '../store';
import { getTournamentStats, nextMatch, normaliseState, roundName, totalRounds, tournamentPhase } from '../lib/tournament';
import { exportBackup, exportMatchesCsv, exportPlayersCsv } from '../lib/share';
import { Crest } from '../components/Crest';
import { MatchSheet } from '../components/MatchSheet';
import { Button, CardChip, Panel, SectionTitle } from '../components/ui';
import { Match } from '../types';

const FORMATS = [3, 5, 7, 11];

const CreateTournament: React.FC = () => {
  const initTournament = useTournamentStore(s => s.initTournament);
  const navigate = useNavigate();
  const [name, setName] = React.useState('');
  const [players, setPlayers] = React.useState(5);

  return (
    <div className="mx-auto max-w-[560px] pt-2 lg:pt-10">
      <p className="text-[14px] font-semibold text-pitch">1-qadam</p>
      <h1 className="mt-1 font-wide text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[44px]">Turnirni yarating</h1>
      <p className="mt-3 text-[16px] text-muted">Nom va format kifoya. Keyin jamoalarni kiritasiz, qura tashlaysiz va natijalarni yozib borasiz.</p>
      <form
        className="mt-8 space-y-6 rounded-2xl border border-line bg-paper p-5 sm:p-6"
        onSubmit={e => {
          e.preventDefault();
          if (!name.trim()) return;
          initTournament(name.trim(), players);
          navigate('/teams');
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
        <Button type="submit" size="lg" className="w-full" disabled={!name.trim()}>Yaratish va jamoalarga o'tish</Button>
      </form>
    </div>
  );
};

interface Step {
  title: string;
  done: boolean;
  detail: string;
}

/** The four stages every tournament goes through, with the current one called out */
const Journey: React.FC<{ steps: Step[]; current: number; action: { label: string; to?: string; onClick?: () => void }; hint: string }> = ({ steps, current, action, hint }) => {
  const navigate = useNavigate();
  return (
    <Panel className="overflow-hidden">
      <ol className="grid grid-cols-4 border-b border-line">
        {steps.map((s, i) => {
          const state = s.done ? 'done' : i === current ? 'now' : 'later';
          return (
            <li key={s.title} className={`relative px-2 py-3 text-center sm:px-4 sm:py-4 sm:text-left ${state === 'now' ? 'bg-chalk' : ''}`}>
              {state === 'now' && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-pitch" />}
              <span className={`mx-auto grid size-7 place-items-center rounded-full text-[13px] font-bold sm:mx-0 ${state === 'done' ? 'bg-pitch text-white' : state === 'now' ? 'bg-whistle text-ink' : 'bg-line text-muted'}`}>
                {state === 'done' ? <Check size={15} strokeWidth={3} /> : i + 1}
              </span>
              <p className={`mt-1.5 text-[12.5px] font-bold sm:text-[14px] ${state === 'later' ? 'text-muted' : ''}`}>{s.title}</p>
              <p className="hidden text-[12.5px] text-muted sm:block">{s.detail}</p>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-[13px] font-semibold text-pitch">Hozirgi qadam</p>
          <p className="mt-0.5 text-[18px] font-bold leading-snug">{hint}</p>
        </div>
        <Button size="lg" onClick={() => (action.onClick ? action.onClick() : navigate(action.to!))}>{action.label}</Button>
      </div>
    </Panel>
  );
};

const DataPanel: React.FC = () => {
  const { tournament, teams, rounds, importTournamentData, deleteTournament } = useTournamentStore();
  const fileRef = React.useRef<HTMLInputElement>(null);
  if (!tournament) return null;

  const restore = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = normaliseState(JSON.parse(String(reader.result)));
        if (!window.confirm('Hozirgi turnir zaxiradagi ma\'lumot bilan almashtiriladi. Davom etilsinmi?')) return;
        importTournamentData(data);
      } catch (e) {
        window.alert(`Faylni o'qib bo'lmadi. ${(e as Error).message || 'Bu EduCup zaxira fayli emas.'}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <Panel className="p-5">
      <SectionTitle>Ma'lumotlar</SectionTitle>
      <p className="-mt-1 text-[14px] text-muted">
        Turnir faqat shu brauzerda saqlanadi. Boshqa qurilmaga o'tish yoki ehtiyot uchun zaxira nusxa oling.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => exportBackup({ tournament, teams, rounds })}><Download />Zaxira nusxa</Button>
        <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}><Upload />Zaxiradan tiklash</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) restore(f); e.target.value = ''; }} />
        <Button variant="secondary" size="sm" disabled={rounds.length === 0} onClick={() => exportMatchesCsv(tournament, teams, rounds)}>O'yinlar, Excel</Button>
        <Button variant="secondary" size="sm" disabled={teams.length === 0} onClick={() => exportPlayersCsv(tournament, teams, rounds)}>O'yinchilar, Excel</Button>
      </div>
      <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-muted">Turnirni o'chirsangiz, jamoalar va natijalar butunlay yo'qoladi.</p>
        <Button
          variant="danger"
          size="sm"
          onClick={() => { if (window.confirm(`"${tournament.name}" turniri butunlay o'chirilsinmi? Buni ortga qaytarib bo'lmaydi.`)) deleteTournament(); }}
        >
          Turnirni o'chirish
        </Button>
      </div>
    </Panel>
  );
};

export const Home: React.FC = () => {
  const state = useTournamentStore();
  const { tournament, teams, rounds, renameTournament } = state;
  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [open, setOpen] = React.useState<{ match: Match; roundIdx: number } | null>(null);

  if (!tournament) return <CreateTournament />;

  const phase = tournamentPhase(state);
  const stats = getTournamentStats(rounds, teams);
  const upcoming = nextMatch(rounds);
  const totalMatches = Math.max(0, teams.length - 1);
  const size = tournament.playersPerTeam;
  const readyTeams = teams.filter(t => t.players.length >= size).length;
  const team = (id?: string | null) => teams.find(t => t.id === id);
  const started = rounds.length > 0;

  const steps: Step[] = [
    { title: 'Jamoalar', done: phase.kind !== 'squads', detail: `${readyTeams} / ${teams.length || '—'} tayyor` },
    { title: 'Qura', done: started, detail: started ? 'Tashlandi' : 'Jamoalardan keyin' },
    { title: 'O\'yinlar', done: phase.kind === 'finished', detail: started ? `${stats.matchesPlayed} / ${totalMatches} o'ynaldi` : 'Quradan keyin' },
    { title: 'Chempion', done: phase.kind === 'finished', detail: phase.kind === 'finished' ? team(phase.championId)?.name ?? '' : 'Finaldan keyin' },
  ];
  const current = steps.findIndex(s => !s.done);

  const next = (() => {
    switch (phase.kind) {
      case 'squads':
        if (teams.length < 2) return { hint: 'Kamida 2 ta jamoa qo\'shing va tarkiblarini kiriting.', action: { label: 'Jamoalarni kiritish', to: '/teams' } };
        return { hint: `${phase.incomplete.length} ta jamoaning tarkibi to'liq emas (har birida ${size} ta o'yinchi kerak).`, action: { label: 'Tarkiblarni to\'ldirish', to: '/teams' } };
      case 'readyToDraw':
        return { hint: `${teams.length} ta jamoa tayyor. Qura tashlab, juftliklarni aniqlang.`, action: { label: 'Qurani boshlash', to: '/bracket' } };
      case 'playing':
        return upcoming
          ? { hint: `${roundName(upcoming.roundIdx, teams.length)}: ${team(upcoming.match.homeTeamId)?.name} — ${team(upcoming.match.awayTeamId)?.name}. O'yin tugagach natijani kiriting.`, action: { label: 'Natijani kiritish', onClick: () => setOpen(upcoming) } }
          : { hint: 'O\'yinlar davom etmoqda.', action: { label: 'O\'yinlarga o\'tish', to: '/bracket' } };
      case 'roundDone':
        return { hint: `${roundName(phase.roundIdx, teams.length)} tugadi. G'oliblar bilan keyingi bosqichni tuzing.`, action: { label: 'Keyingi bosqichga', to: '/bracket' } };
      case 'finished':
        return { hint: `Turnir yakunlandi! Chempion: ${team(phase.championId)?.name}. Natijani kanalga e'lon qiling.`, action: { label: 'Chempionni e\'lon qilish', to: '/share' } };
    }
  })();

  const saveTitle = () => {
    if (title.trim()) renameTournament(title.trim());
    setEditing(false);
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <header>
        {editing ? (
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') setEditing(false); }}
              aria-label="Turnir nomi"
              className="h-12 w-full min-w-0 rounded-lg border border-line bg-paper px-3 font-wide text-[24px] font-extrabold outline-none focus:border-pitch"
            />
            <Button size="lg" onClick={saveTitle} aria-label="Saqlash"><Check /></Button>
          </div>
        ) : (
          <h1 className="flex items-center gap-2 font-wide text-[30px] font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-[38px]">
            <span className="min-w-0 truncate">{tournament.name}</span>
            <button onClick={() => { setTitle(tournament.name); setEditing(true); }} aria-label="Nomini o'zgartirish" className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink">
              <Pencil size={17} />
            </button>
          </h1>
        )}
        <p className="mt-1 text-[14px] text-muted">{size}×{size} format, {teams.length} ta jamoa{started ? `, ${totalRounds(teams.length)} ta bosqich` : ''}</p>
      </header>

      <Journey steps={steps} current={current === -1 ? 3 : current} action={next.action} hint={next.hint} />

      {started && (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="grid grid-cols-3 gap-3 self-start">
            {[
              [`${stats.matchesPlayed}/${totalMatches}`, 'o\'yin'],
              [stats.totalGoals, 'gol'],
              [stats.yellowCards + stats.redCards, <span key="c" className="flex items-center gap-1"><CardChip color="yellow" /><CardChip color="red" />kartochka</span>],
            ].map(([v, l], i) => (
              <div key={i} className="rounded-xl border border-line bg-paper px-4 py-3.5">
                <p className="font-condensed tabular text-[30px] font-extrabold leading-none">{v}</p>
                <p className="mt-1.5 text-[13px] text-muted">{l}</p>
              </div>
            ))}
            <Link to="/bracket" className="col-span-3 rounded-xl border border-dashed border-line px-4 py-3 text-center text-[14px] font-semibold text-pitch hover:bg-paper">
              Barcha o'yinlar va jadvalni ko'rish
            </Link>
          </div>
          <Panel className="p-5">
            <SectionTitle action={<Link to="/stats" className="text-[13px] font-semibold text-pitch hover:underline">Statistika</Link>}>To'purarlar</SectionTitle>
            {stats.topScorers.length === 0 ? (
              <p className="py-4 text-[14px] text-muted">Gol urganlar natija kiritilgach shu yerda chiqadi.</p>
            ) : (
              <ul className="divide-y divide-line">
                {stats.topScorers.slice(0, 5).map((p, i) => (
                  <li key={p.key} className="flex items-center gap-3 py-2.5">
                    <span className="w-4 font-condensed text-[15px] font-bold text-muted">{i + 1}</span>
                    <Crest team={team(p.teamId)} size={22} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium">{p.name}</p>
                      <p className="truncate text-[12px] text-muted">{team(p.teamId)?.name}</p>
                    </div>
                    <b className="font-condensed tabular text-[22px] font-extrabold">{p.goals}</b>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}

      <DataPanel />

      {open && <MatchSheet match={open.match} roundIdx={open.roundIdx} onClose={() => setOpen(null)} />}
    </div>
  );
};
