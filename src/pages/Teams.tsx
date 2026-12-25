import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardPaste, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { useTournamentStore } from '../store';
import { MAX_TEAMS } from '../lib/tournament';
import { Crest } from '../components/Crest';
import { Button, Empty } from '../components/ui';
import { Team } from '../types';

/** Splits pasted text into names: one per line, or separated by commas/semicolons */
const parseNames = (text: string) =>
  text.split(/[\n,;]+/).map(s => s.replace(/^\s*\d+[.)]\s*/, '').trim().replace(/\s+/g, ' ')).filter(Boolean);

const TeamCard: React.FC<{ team: Team; locked: boolean; size: number; autoFocus: boolean }> = ({ team, locked, size, autoFocus }) => {
  const { removeTeam, updateTeamPlayers, setTeamCaptain, renameTeam } = useTournamentStore();
  const [player, setPlayer] = React.useState('');
  const [error, setError] = React.useState('');
  const [pasting, setPasting] = React.useState(false);
  const [paste, setPaste] = React.useState('');
  const [renaming, setRenaming] = React.useState(false);
  const [name, setName] = React.useState(team.name);
  const missing = Math.max(0, size - team.players.length);
  const full = missing === 0;

  const add = (names: string[]) => {
    const existing = new Set(team.players.map(p => p.toLowerCase()));
    const fresh: string[] = [];
    names.forEach(n => {
      if (!existing.has(n.toLowerCase()) && !fresh.some(f => f.toLowerCase() === n.toLowerCase())) fresh.push(n);
    });
    const room = size - team.players.length;
    const accepted = fresh.slice(0, room);
    if (accepted.length === 0) {
      setError(fresh.length ? 'Jamoa to\'lgan' : 'Bu o\'yinchi allaqachon bor');
      return false;
    }
    updateTeamPlayers(team.id, [...team.players, ...accepted]);
    if (!team.captainName) setTeamCaptain(team.id, accepted[0]);
    setError(fresh.length > room ? `${fresh.length - room} ta ism sig'madi: jamoada ${size} ta o'yinchi bo'ladi` : '');
    return true;
  };

  const removePlayer = (p: string) => {
    const next = team.players.filter(x => x !== p);
    updateTeamPlayers(team.id, next);
    if (team.captainName === p) setTeamCaptain(team.id, next[0] ?? '');
  };

  const saveName = () => {
    if (name.trim() === team.name || renameTeam(team.id, name)) setRenaming(false);
    else setError('Bunday nomli jamoa bor');
  };

  return (
    <article className={`rounded-xl border bg-paper p-4 sm:p-5 ${full ? 'border-line' : 'border-whistle/70'}`}>
      <div className="flex items-start gap-3">
        <Crest team={team} size={38} />
        <div className="min-w-0 flex-1">
          {renaming ? (
            <form onSubmit={e => { e.preventDefault(); saveName(); }} className="flex gap-1.5">
              <input autoFocus value={name} onChange={e => setName(e.target.value)} onBlur={saveName} aria-label="Jamoa nomi" className="h-9 min-w-0 flex-1 rounded-lg border border-pitch bg-chalk px-2.5 text-[16px] font-bold outline-none" />
            </form>
          ) : (
            <button onClick={() => { setName(team.name); setRenaming(true); }} className="group flex max-w-full items-center gap-1.5 text-left" aria-label={`${team.name}: nomini o'zgartirish`}>
              <h3 className="truncate text-[17px] font-bold">{team.name}</h3>
              <Pencil size={14} className="shrink-0 text-muted opacity-60 group-hover:opacity-100" />
            </button>
          )}
          <div className="mt-1.5 flex items-center gap-2">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
              <span className={`block h-full rounded-full ${full ? 'bg-pitch' : 'bg-whistle'}`} style={{ width: `${(team.players.length / size) * 100}%` }} />
            </span>
            <span className={`text-[13px] ${full ? 'font-semibold text-pitch' : 'text-muted'}`}>
              {full ? 'Tayyor' : `yana ${missing} ta o'yinchi`}
            </span>
          </div>
        </div>
        {!locked && (
          <button
            onClick={() => window.confirm(`"${team.name}" jamoasi o'chirilsinmi?`) && removeTeam(team.id)}
            aria-label={`${team.name} jamoasini o'chirish`}
            className="grid size-9 place-items-center rounded-lg text-muted hover:bg-chalk hover:text-card-red"
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>

      {team.players.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {team.players.map(p => {
            const captain = team.captainName === p;
            return (
              <li key={p} className={`flex items-center gap-1 rounded-lg border py-1 pl-2.5 text-[14px] ${captain ? 'border-whistle bg-whistle/15 font-semibold' : 'border-line bg-chalk'} ${locked ? 'pr-2.5' : 'pr-1'}`}>
                {captain && <Star size={13} className="fill-whistle text-[#b48a12]" aria-label="Sardor" />}
                {p}
                {!locked && (
                  <span className="flex">
                    {!captain && (
                      <button onClick={() => setTeamCaptain(team.id, p)} aria-label={`${p}ni sardor qilish`} title="Sardor qilish" className="grid size-7 place-items-center rounded-md text-muted hover:bg-paper hover:text-[#b48a12]">
                        <Star size={13} />
                      </button>
                    )}
                    <button onClick={() => removePlayer(p)} aria-label={`${p}ni olib tashlash`} className="grid size-7 place-items-center rounded-md text-muted hover:bg-paper hover:text-card-red">
                      <X size={14} />
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!locked && !full && (
        pasting ? (
          <div className="mt-4 space-y-2">
            <textarea
              autoFocus
              value={paste}
              onChange={e => setPaste(e.target.value)}
              rows={Math.min(8, Math.max(3, missing))}
              placeholder={'Har qatorga bitta ism:\nAziz Karimov\nJasur Rahimov'}
              aria-label={`${team.name} uchun o'yinchilar ro'yxati`}
              className="w-full rounded-lg border border-line bg-chalk px-3 py-2 text-[14px] leading-relaxed outline-none focus:border-pitch"
            />
            <div className="flex gap-2">
              <Button size="sm" disabled={!parseNames(paste).length} onClick={() => { if (add(parseNames(paste))) { setPaste(''); setPasting(false); } }}>
                {parseNames(paste).length ? `${Math.min(parseNames(paste).length, missing)} ta o'yinchini qo'shish` : 'Qo\'shish'}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPasting(false)}>Bekor qilish</Button>
            </div>
          </div>
        ) : (
          <form className="mt-4" onSubmit={e => { e.preventDefault(); const n = parseNames(player); if (n.length && add(n)) setPlayer(''); }}>
            <div className="flex gap-2">
              <input
                autoFocus={autoFocus}
                value={player}
                onChange={e => { setPlayer(e.target.value); setError(''); }}
                placeholder="O'yinchi ismi va familiyasi"
                aria-label={`${team.name} uchun o'yinchi`}
                enterKeyHint="next"
                className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-chalk px-3 text-[15px] outline-none focus:border-pitch"
              />
              <Button type="submit" disabled={!player.trim()} aria-label="O'yinchi qo'shish"><Plus /></Button>
            </div>
            <button type="button" onClick={() => setPasting(true)} className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-pitch hover:underline">
              <ClipboardPaste size={14} />Ro'yxatni birdan joylash
            </button>
          </form>
        )
      )}
      {error && <p className="mt-1.5 text-[13px] text-card-red">{error}</p>}
    </article>
  );
};

export const Teams: React.FC = () => {
  const { tournament, teams, rounds, addTeam, seedTeams } = useTournamentStore();
  const navigate = useNavigate();
  const [name, setName] = React.useState('');
  const [error, setError] = React.useState('');
  const [lastAdded, setLastAdded] = React.useState<string | null>(null);
  if (!tournament) return null;

  const locked = rounds.length > 0;
  const size = tournament.playersPerTeam;
  const readyCount = teams.filter(t => t.players.length >= size).length;
  const ready = teams.length >= 2 && readyCount === teams.length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim().replace(/\s+/g, ' ');
    if (!value) return;
    if (teams.some(t => t.name.toLowerCase() === value.toLowerCase())) {
      setError('Bunday nomli jamoa allaqachon bor');
      return;
    }
    addTeam(value);
    setLastAdded(value);
    setName('');
    setError('');
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-wide text-[30px] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[38px]">Jamoalar</h1>
          <p className="mt-2 text-[15px] text-muted">
            {locked
              ? 'Qura tashlangan, tarkiblar endi o\'zgarmaydi.'
              : <>Har jamoada <b className="text-ink">{size} ta</b> o'yinchi. Tayyor: <b className="text-ink">{readyCount} / {teams.length}</b>{teams.length < 2 ? ', kamida 2 ta jamoa kerak' : ''}.</>}
          </p>
        </div>
        {!locked && ready && <div className="hidden md:block"><Button size="lg" onClick={() => navigate('/bracket')}>Hammasi tayyor, quraga o'tish</Button></div>}
      </header>

      {!locked && (
        <form onSubmit={submit} className="rounded-xl border border-line bg-paper p-3">
          <div className="flex gap-2">
            <input
              autoFocus={teams.length === 0}
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              disabled={teams.length >= MAX_TEAMS}
              placeholder={teams.length >= MAX_TEAMS ? `Eng ko'pi ${MAX_TEAMS} ta jamoa` : 'Yangi jamoa nomi'}
              aria-label="Yangi jamoa nomi"
              className="h-11 min-w-0 flex-1 rounded-lg bg-chalk px-4 text-[15px] font-medium outline-none focus:ring-2 focus:ring-pitch"
            />
            <Button type="submit" disabled={!name.trim() || teams.length >= MAX_TEAMS}><Plus />Jamoa</Button>
          </div>
          {error && <p className="mt-1.5 px-1 text-[13px] text-card-red">{error}</p>}
        </form>
      )}

      {teams.length === 0 ? (
        <Empty title="Birinchi jamoani qo'shing" action={<Button variant="secondary" onClick={seedTeams}>8 ta namuna jamoa bilan sinab ko'rish</Button>}>
          Jamoa nomini yozib "Jamoa" tugmasini bosing, keyin o'yinchilarini kiriting. Shunchaki sinab ko'rmoqchi bo'lsangiz, namuna jamoalar bilan boshlang.
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teams.map(t => (
            <TeamCard key={t.id} team={t} locked={locked} size={size} autoFocus={t.name === lastAdded} />
          ))}
        </div>
      )}

      {!locked && teams.length > 0 && (
        <div className="pb-safe fixed inset-x-0 bottom-16 z-20 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur md:hidden">
          <Button size="lg" className="w-full" disabled={!ready} onClick={() => navigate('/bracket')}>
            {ready ? 'Hammasi tayyor, quraga o\'tish' : `Tayyor: ${readyCount} / ${teams.length}${teams.length < 2 ? ', kamida 2 ta jamoa' : ''}`}
          </Button>
        </div>
      )}
    </div>
  );
};
