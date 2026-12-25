import React from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useTournamentStore } from '../store';
import { getTournamentStats, PlayerStat, TeamStat } from '../lib/tournament';
import { Crest } from '../components/Crest';
import { CardChip, Empty, PageHeader, Panel } from '../components/ui';

type PlayerSort = 'goals' | 'assists' | 'cards';
type TeamSort = 'wins' | 'goalsFor' | 'diff';

const SortHeader: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode; className?: string }> = ({ active, onClick, children, className = '' }) => (
  <th className={`px-3 py-3 ${className}`} aria-sort={active ? 'descending' : 'none'}>
    <button onClick={onClick} className={`inline-flex items-center gap-1 text-[13px] font-semibold ${active ? 'text-ink' : 'text-muted hover:text-ink'}`}>
      {children}
      <ChevronDown size={14} className={active ? '' : 'opacity-0'} />
    </button>
  </th>
);

const Leader: React.FC<{ label: string; name?: string; team?: string; value: number; unit: string }> = ({ label, name, team, value, unit }) => (
  <Panel className="p-4">
    <p className="text-[13px] font-semibold text-muted">{label}</p>
    {name ? (
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[17px] font-bold">{name}</p>
          <p className="truncate text-[13px] text-muted">{team}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="font-condensed tabular text-[34px] font-extrabold leading-none">{value}</span>
          <span className="block text-[12px] text-muted">{unit}</span>
        </p>
      </div>
    ) : (
      <p className="mt-2 text-[14px] text-muted">Hali ma'lumot yo'q</p>
    )}
  </Panel>
);

export const Stats: React.FC = () => {
  const { tournament, rounds, teams } = useTournamentStore();
  const [tab, setTab] = React.useState<'players' | 'teams'>('players');
  const [query, setQuery] = React.useState('');
  const [playerSort, setPlayerSort] = React.useState<PlayerSort>('goals');
  const [teamSort, setTeamSort] = React.useState<TeamSort>('wins');
  const stats = React.useMemo(() => getTournamentStats(rounds, teams), [rounds, teams]);
  if (!tournament) return null;

  const teamOf = (id: string) => teams.find(t => t.id === id);
  const q = query.trim().toLowerCase();
  const players = stats.allPlayers
    .filter(p => !q || p.name.toLowerCase().includes(q) || teamOf(p.teamId)?.name.toLowerCase().includes(q))
    .sort((a: PlayerStat, b: PlayerStat) => {
      const cards = (p: PlayerStat) => p.redCards * 2 + p.yellowCards;
      const primary = playerSort === 'goals' ? b.goals - a.goals : playerSort === 'assists' ? b.assists - a.assists : cards(b) - cards(a);
      return primary || b.goals - a.goals || b.assists - a.assists || a.name.localeCompare(b.name);
    });
  const teamRows = [...stats.allTeams].sort((a: TeamStat, b: TeamStat) => {
    const diff = (t: TeamStat) => t.goalsFor - t.goalsAgainst;
    const primary = teamSort === 'wins' ? b.wins - a.wins : teamSort === 'goalsFor' ? b.goalsFor - a.goalsFor : diff(b) - diff(a);
    return primary || diff(b) - diff(a) || b.goalsFor - a.goalsFor || a.name.localeCompare(b.name);
  });
  const carded = [...stats.allPlayers].filter(p => p.yellowCards + p.redCards > 0).sort((a, b) => b.redCards * 2 + b.yellowCards - (a.redCards * 2 + a.yellowCards))[0];

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      <PageHeader
        title="Statistika"
        description={stats.matchesPlayed ? `${stats.matchesPlayed} ta o'yin o'ynaldi, ${stats.totalGoals} ta gol urildi.` : "Hali o'yin natijasi yo'q. Natijalar kiritilgach to'purarlar, golli paslar va kartochkalar shu yerda chiqadi."}
        actions={
          <div className="flex rounded-lg border border-line bg-paper p-1" role="tablist">
            {(['players', 'teams'] as const).map(t => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-md px-4 py-2 text-[14px] font-semibold ${tab === t ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
                {t === 'players' ? 'O\'yinchilar' : 'Jamoalar'}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-3">
        <Leader label="Eng ko'p gol" name={stats.topScorers[0]?.name} team={teamOf(stats.topScorers[0]?.teamId ?? '')?.name} value={stats.topScorers[0]?.goals ?? 0} unit="gol" />
        <Leader label="Eng ko'p golli pas" name={stats.topAssisters[0]?.name} team={teamOf(stats.topAssisters[0]?.teamId ?? '')?.name} value={stats.topAssisters[0]?.assists ?? 0} unit="pas" />
        <Panel className="p-4">
          <p className="text-[13px] font-semibold text-muted">Kartochkalar</p>
          <div className="mt-2 flex items-end gap-5">
            <p className="flex items-center gap-2"><CardChip color="yellow" className="!w-3 !h-4" /><span className="font-condensed tabular text-[34px] font-extrabold leading-none">{stats.yellowCards}</span></p>
            <p className="flex items-center gap-2"><CardChip color="red" className="!w-3 !h-4" /><span className="font-condensed tabular text-[34px] font-extrabold leading-none">{stats.redCards}</span></p>
          </div>
          {carded && <p className="mt-2 truncate text-[13px] text-muted">Ko'p olgan: {carded.name}</p>}
        </Panel>
      </div>

      {tab === 'players' ? (
        <Panel className="overflow-hidden">
          <div className="border-b border-line p-3">
            <label className="relative block max-w-[340px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="O'yinchi yoki jamoa" aria-label="Qidirish" className="h-10 w-full rounded-lg bg-chalk pl-9 pr-3 text-[14px] outline-none focus:ring-2 focus:ring-pitch" />
            </label>
          </div>
          {players.length === 0 ? (
            <div className="p-6"><Empty title="O'yinchi topilmadi">Qidiruvni o'zgartirib ko'ring.</Empty></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead className="border-b border-line bg-chalk/60">
                  <tr>
                    <th className="w-12 px-4 py-3 text-[13px] font-semibold text-muted">#</th>
                    <th className="px-3 py-3 text-[13px] font-semibold text-muted">O'yinchi</th>
                    <SortHeader active={playerSort === 'goals'} onClick={() => setPlayerSort('goals')} className="text-right">Gol</SortHeader>
                    <SortHeader active={playerSort === 'assists'} onClick={() => setPlayerSort('assists')} className="text-right">Golli pas</SortHeader>
                    <SortHeader active={playerSort === 'cards'} onClick={() => setPlayerSort('cards')} className="text-right">Kartochka</SortHeader>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {players.map((p, i) => {
                    const team = teamOf(p.teamId);
                    return (
                      <tr key={p.key}>
                        <td className="px-4 py-3 font-condensed tabular text-[15px] font-bold text-muted">{i + 1}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <Crest team={team} size={22} />
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-semibold">{p.name}{team?.captainName === p.name && <span className="ml-1.5 text-[12px] font-medium text-muted">sardor</span>}</p>
                              <p className="truncate text-[12px] text-muted">{team?.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className={`px-3 py-3 text-right font-condensed tabular text-[19px] font-extrabold ${p.goals ? '' : 'text-line'}`}>{p.goals}</td>
                        <td className={`px-3 py-3 text-right font-condensed tabular text-[19px] font-extrabold ${p.assists ? '' : 'text-line'}`}>{p.assists}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-end gap-3 text-[14px] font-bold">
                            {p.yellowCards > 0 && <span className="flex items-center gap-1"><CardChip color="yellow" />{p.yellowCards}</span>}
                            {p.redCards > 0 && <span className="flex items-center gap-1"><CardChip color="red" />{p.redCards}</span>}
                            {p.yellowCards + p.redCards === 0 && <span className="text-line">—</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead className="border-b border-line bg-chalk/60">
              <tr>
                <th className="w-12 px-4 py-3 text-[13px] font-semibold text-muted">#</th>
                <th className="px-3 py-3 text-[13px] font-semibold text-muted">Jamoa</th>
                <th className="px-3 py-3 text-right text-[13px] font-semibold text-muted">O'yin</th>
                <SortHeader active={teamSort === 'wins'} onClick={() => setTeamSort('wins')} className="text-right">G'alaba</SortHeader>
                <SortHeader active={teamSort === 'goalsFor'} onClick={() => setTeamSort('goalsFor')} className="text-right">Gollar</SortHeader>
                <SortHeader active={teamSort === 'diff'} onClick={() => setTeamSort('diff')} className="text-right">Farq</SortHeader>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {teamRows.map((t, i) => {
                const diff = t.goalsFor - t.goalsAgainst;
                return (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-condensed tabular text-[15px] font-bold text-muted">{i + 1}</td>
                    <td className="px-3 py-3"><span className="flex items-center gap-2.5 text-[14px] font-semibold"><Crest team={teamOf(t.id)} size={22} />{t.name}</span></td>
                    <td className="px-3 py-3 text-right tabular text-[14px] text-muted">{t.played}</td>
                    <td className="px-3 py-3 text-right font-condensed tabular text-[19px] font-extrabold">{t.wins}</td>
                    <td className="px-3 py-3 text-right tabular text-[14px]">{t.goalsFor}:{t.goalsAgainst}</td>
                    <td className={`px-3 py-3 text-right font-condensed tabular text-[17px] font-bold ${diff > 0 ? 'text-pitch' : diff < 0 ? 'text-card-red' : 'text-muted'}`}>{diff > 0 ? `+${diff}` : diff}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
};
