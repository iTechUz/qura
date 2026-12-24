import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Star, Trash2, X } from 'lucide-react';
import { useTournamentStore } from '../store';
import { MAX_TEAMS } from '../lib/tournament';
import { Crest } from '../components/Crest';
import { Button, Empty, PageHeader } from '../components/ui';
import { Team } from '../types';

const TeamCard: React.FC<{ team: Team; locked: boolean; size: number }> = ({ team, locked, size }) => {
  const { removeTeam, updateTeamPlayers, setTeamCaptain } = useTournamentStore();
  const [player, setPlayer] = React.useState('');
  const [error, setError] = React.useState('');
  const full = team.players.length >= size;

  const addPlayer = () => {
    const name = player.trim().replace(/\s+/g, ' ');
    if (!name) return;
    if (team.players.some(p => p.toLowerCase() === name.toLowerCase())) {
      setError('Bu jamoada shunday ismli o\'yinchi bor');
      return;
    }
    updateTeamPlayers(team.id, [...team.players, name]);
    if (!team.captainName) setTeamCaptain(team.id, name);
    setPlayer('');
    setError('');
  };

  const removePlayer = (name: string) => {
    const next = team.players.filter(p => p !== name);
    updateTeamPlayers(team.id, next);
    if (team.captainName === name) setTeamCaptain(team.id, next[0] ?? '');
  };

  return (
    <article className="rounded-xl border border-line bg-paper p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Crest team={team} size={38} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[17px] font-bold">{team.name}</h3>
          <p className={`text-[13px] ${full ? 'text-pitch font-semibold' : 'text-muted'}`}>
            {team.players.length} / {size} o'yinchi{full ? ', tayyor' : ''}
          </p>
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

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {team.players.map(p => {
          const captain = team.captainName === p;
          return (
            <li key={p} className={`group flex items-center gap-1 rounded-lg border py-1 pl-2.5 text-[14px] ${captain ? 'border-whistle bg-whistle/15 font-semibold' : 'border-line bg-chalk'} ${locked ? 'pr-2.5' : 'pr-1'}`}>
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
        {team.players.length === 0 && <li className="text-[14px] text-muted">Tarkib hali bo'sh</li>}
      </ul>

      {!locked && !full && (
        <form className="mt-4" onSubmit={e => { e.preventDefault(); addPlayer(); }}>
          <div className="flex gap-2">
            <input
              value={player}
              onChange={e => { setPlayer(e.target.value); setError(''); }}
              placeholder="O'yinchi ismi va familiyasi"
              aria-label={`${team.name} uchun o'yinchi`}
              className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-chalk px-3 text-[14px] outline-none focus:border-pitch"
            />
            <Button type="submit" variant="secondary" disabled={!player.trim()} aria-label="O'yinchi qo'shish"><Plus /></Button>
          </div>
          {error && <p className="mt-1.5 text-[13px] text-card-red">{error}</p>}
        </form>
      )}
    </article>
  );
};

export const Teams: React.FC = () => {
  const { tournament, teams, rounds, addTeam, seedTeams } = useTournamentStore();
  const navigate = useNavigate();
  const [name, setName] = React.useState('');
  const [error, setError] = React.useState('');
  if (!tournament) return null;

  const locked = rounds.length > 0;
  const size = tournament.playersPerTeam;
  const ready = teams.length >= 2 && teams.every(t => t.players.length >= size);
  const incomplete = teams.filter(t => t.players.length < size).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim().replace(/\s+/g, ' ');
    if (!value) return;
    if (teams.some(t => t.name.toLowerCase() === value.toLowerCase())) {
      setError('Bunday nomli jamoa allaqachon bor');
      return;
    }
    addTeam(value);
    setName('');
    setError('');
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      <PageHeader
        title="Jamoalar"
        description={locked
          ? 'Turnir boshlangan, tarkiblar qulflangan.'
          : <>Har bir jamoada <b className="text-ink">{size} ta</b> o'yinchi bo'lishi kerak. Jamoalar soni: {teams.length} / {MAX_TEAMS}.</>}
        actions={!locked && ready && <Button size="lg" onClick={() => navigate('/bracket')}>Quraga o'tish</Button>}
      />

      {!locked && (
        <form onSubmit={submit} className="rounded-xl border border-line bg-paper p-3">
          <div className="flex gap-2">
            <input
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              disabled={teams.length >= MAX_TEAMS}
              placeholder={teams.length >= MAX_TEAMS ? `Eng ko'pi ${MAX_TEAMS} ta jamoa` : 'Yangi jamoa nomi'}
              aria-label="Yangi jamoa nomi"
              className="h-11 min-w-0 flex-1 rounded-lg bg-chalk px-4 text-[15px] font-medium outline-none focus:ring-2 focus:ring-pitch"
            />
            <Button type="submit" disabled={!name.trim() || teams.length >= MAX_TEAMS}><Plus />Qo'shish</Button>
          </div>
          {error && <p className="mt-1.5 px-1 text-[13px] text-card-red">{error}</p>}
        </form>
      )}

      {teams.length === 0 ? (
        <Empty
          title="Hali jamoa yo'q"
          action={<Button variant="secondary" onClick={seedTeams}>Namuna jamoalar bilan to'ldirish</Button>}
        >
          Yuqorida jamoa nomini yozing. Sinab ko'rish uchun 8 ta namuna jamoa bilan ham boshlasa bo'ladi.
        </Empty>
      ) : (
        <>
          {!locked && incomplete > 0 && teams.length >= 2 && (
            <p className="text-[14px] text-muted">Qura tashlash uchun yana {incomplete} ta jamoaning tarkibini to'ldiring.</p>
          )}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {teams.map(t => <TeamCard key={t.id} team={t} locked={locked} size={size} />)}
          </div>
        </>
      )}
    </div>
  );
};
