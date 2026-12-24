import { v4 as uuidv4 } from 'uuid';
import { Match, MatchEvent, Round, Team, TournamentState } from '../types';

export const MAX_TEAMS = 16;

export const fisherYatesShuffle = <T,>(array: T[]): T[] => {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/** Number of knockout rounds needed for n teams */
export const totalRounds = (n: number) => (n < 2 ? 0 : Math.ceil(Math.log2(n)));

/**
 * Round-one layout for n teams. Brackets are padded to the next power of two,
 * so byes only happen in round one and no team skips more than one round.
 * true = a real match, false = a team advances without playing.
 * Byes are spread out so two real matches are not stacked on one side.
 */
export const roundOneSlots = (n: number): boolean[] => {
  if (n < 2) return [];
  const slots = 2 ** (totalRounds(n) - 1);
  const real = n - slots;
  const order = [
    ...Array.from({ length: slots }, (_, i) => i).filter(i => i % 2 === 0),
    ...Array.from({ length: slots }, (_, i) => i).filter(i => i % 2 === 1),
  ];
  const result = Array(slots).fill(false);
  order.slice(0, real).forEach(i => { result[i] = true; });
  return result;
};

const newMatch = (roundIndex: number, homeTeamId: string, awayTeamId: string | null): Match => ({
  id: uuidv4(),
  roundIndex,
  homeTeamId,
  awayTeamId,
  events: [],
  status: awayTeamId ? 'pending' : 'bye',
  winnerTeamId: awayTeamId ? undefined : homeTeamId,
});

/** Builds round one from the exact order teams were drawn in */
export const buildRoundOne = (drawOrder: string[]): Match[] => {
  const slots = roundOneSlots(drawOrder.length);
  const queue = [...drawOrder];
  return slots.map(isReal => {
    const home = queue.shift()!;
    const away = isReal ? queue.shift()! : null;
    return newMatch(0, home, away);
  });
};

export const buildNextRound = (previous: Round): Match[] => {
  const winners = previous.matches.map(m => m.winnerTeamId).filter((id): id is string => !!id);
  const matches: Match[] = [];
  for (let i = 0; i < winners.length; i += 2) {
    matches.push(newMatch(previous.index + 1, winners[i], winners[i + 1] ?? null));
  }
  return matches;
};

export const goalsFor = (match: Match, teamId: string | null) =>
  teamId ? match.events.filter(e => e.type === 'goal' && e.teamId === teamId).length : 0;

export const score = (match: Match): [number, number] => [
  goalsFor(match, match.homeTeamId),
  goalsFor(match, match.awayTeamId),
];

/** Winner from goals, falling back to the penalty winner on a draw */
export const decideWinner = (match: Pick<Match, 'homeTeamId' | 'awayTeamId' | 'events' | 'penaltyWinnerId'>): string | undefined => {
  if (!match.awayTeamId) return match.homeTeamId;
  const h = match.events.filter(e => e.type === 'goal' && e.teamId === match.homeTeamId).length;
  const a = match.events.filter(e => e.type === 'goal' && e.teamId === match.awayTeamId).length;
  if (h > a) return match.homeTeamId;
  if (a > h) return match.awayTeamId;
  return match.penaltyWinnerId;
};

export const roundName = (index: number, teamCount: number): string => {
  const fromEnd = totalRounds(teamCount) - 1 - index;
  if (fromEnd === 0) return 'Final';
  if (fromEnd === 1) return 'Yarim final';
  if (fromEnd === 2) return 'Chorak final';
  if (fromEnd === 3) return '1/8 final';
  return `${index + 1}-bosqich`;
};

/** "Final" → "finalda", "Yarim final" → "yarim finalda" */
export const roundLocative = (name: string) => `${name.charAt(0).toLowerCase()}${name.slice(1)}da`;

/** Match counts for every round, including ones not generated yet */
export const projectedRoundSizes = (teamCount: number): number[] => {
  const sizes: number[] = [];
  let slots = roundOneSlots(teamCount).length;
  while (slots >= 1) {
    sizes.push(slots);
    if (slots === 1) break;
    slots = slots / 2;
  }
  return sizes;
};

export const championId = (state: Pick<TournamentState, 'teams' | 'rounds'>): string | undefined => {
  const { rounds, teams } = state;
  if (rounds.length === 0 || rounds.length < totalRounds(teams.length)) return undefined;
  const last = rounds[rounds.length - 1];
  if (last.matches.length !== 1) return undefined;
  return last.matches[0].status === 'finished' ? last.matches[0].winnerTeamId : undefined;
};

export const nextMatch = (rounds: Round[]): { match: Match; roundIdx: number } | undefined => {
  for (let r = 0; r < rounds.length; r++) {
    const match = rounds[r].matches.find(m => m.status === 'pending');
    if (match) return { match, roundIdx: r };
  }
  return undefined;
};

// ---------- Statistics ----------

export interface PlayerStat {
  key: string;
  name: string;
  teamId: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
}

export interface TeamStat {
  id: string;
  name: string;
  played: number;
  wins: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  yellowCards: number;
  redCards: number;
}

/** Players are keyed by team + name, so namesakes in different teams stay apart */
export const playerKey = (teamId: string, name: string) => `${teamId}::${name}`;

export const getTournamentStats = (rounds: Round[], teams: Team[]) => {
  const finished = rounds.flatMap(r => r.matches).filter(m => m.status === 'finished');
  const players = new Map<string, PlayerStat>();
  const teamStats = new Map<string, TeamStat>();

  teams.forEach(t => {
    teamStats.set(t.id, { id: t.id, name: t.name, played: 0, wins: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, yellowCards: 0, redCards: 0 });
    t.players.forEach(p => players.set(playerKey(t.id, p), { key: playerKey(t.id, p), name: p, teamId: t.id, goals: 0, assists: 0, yellowCards: 0, redCards: 0 }));
  });

  const player = (teamId: string, name?: string) => {
    if (!name) return undefined;
    const key = playerKey(teamId, name);
    if (!players.has(key)) players.set(key, { key, name, teamId, goals: 0, assists: 0, yellowCards: 0, redCards: 0 });
    return players.get(key)!;
  };

  let totalGoals = 0;
  let yellowCards = 0;
  let redCards = 0;

  finished.forEach(m => {
    const [h, a] = score(m);
    totalGoals += h + a;
    const sides: [string | null, number, number][] = [[m.homeTeamId, h, a], [m.awayTeamId, a, h]];
    sides.forEach(([id, gf, ga]) => {
      const ts = id ? teamStats.get(id) : undefined;
      if (!ts) return;
      ts.played++;
      ts.goalsFor += gf;
      ts.goalsAgainst += ga;
      if (m.winnerTeamId === id) ts.wins++; else ts.losses++;
    });
    m.events.forEach((e: MatchEvent) => {
      const ts = teamStats.get(e.teamId);
      if (e.type === 'goal') {
        const p = player(e.teamId, e.player);
        if (p) p.goals++;
        const as = player(e.teamId, e.assist);
        if (as) as.assists++;
      } else if (e.type === 'yellow') {
        yellowCards++;
        if (ts) ts.yellowCards++;
        const p = player(e.teamId, e.player);
        if (p) p.yellowCards++;
      } else {
        redCards++;
        if (ts) ts.redCards++;
        const p = player(e.teamId, e.player);
        if (p) p.redCards++;
      }
    });
  });

  const allPlayers = [...players.values()];
  const topScorers = allPlayers.filter(p => p.goals > 0)
    .sort((x, y) => y.goals - x.goals || y.assists - x.assists || x.name.localeCompare(y.name));
  const topAssisters = allPlayers.filter(p => p.assists > 0)
    .sort((x, y) => y.assists - x.assists || y.goals - x.goals);

  return {
    matchesPlayed: finished.length,
    totalGoals,
    yellowCards,
    redCards,
    allPlayers,
    topScorers,
    topAssisters,
    allTeams: [...teamStats.values()],
  };
};

// ---------- Persistence: migrating data saved by the previous version ----------

interface LegacyMatch {
  id: string;
  roundIndex: number;
  homeTeamId: string;
  awayTeamId: string | null;
  scoreHome?: number;
  scoreAway?: number;
  homeGoals?: string[];
  awayGoals?: string[];
  homeAssists?: string[];
  awayAssists?: string[];
  homeYellowCards?: string[];
  awayYellowCards?: string[];
  homeRedCards?: string[];
  awayRedCards?: string[];
  winnerTeamId?: string;
  status: Match['status'];
}

const legacyEvents = (m: LegacyMatch): MatchEvent[] => {
  const events: MatchEvent[] = [];
  const side = (teamId: string | null, total: number | undefined, goals: string[] = [], assists: string[] = [], yellows: string[] = [], reds: string[] = []) => {
    if (!teamId) return;
    const count = Math.max(total ?? 0, goals.length);
    for (let i = 0; i < count; i++) {
      events.push({ id: uuidv4(), type: 'goal', teamId, player: goals[i] || '', assist: assists[i] || undefined });
    }
    yellows.forEach(p => events.push({ id: uuidv4(), type: 'yellow', teamId, player: p || '' }));
    reds.forEach(p => events.push({ id: uuidv4(), type: 'red', teamId, player: p || '' }));
  };
  side(m.homeTeamId, m.scoreHome, m.homeGoals, m.homeAssists, m.homeYellowCards, m.homeRedCards);
  side(m.awayTeamId, m.scoreAway, m.awayGoals, m.awayAssists, m.awayYellowCards, m.awayRedCards);
  return events;
};

/** Accepts current or legacy data (old localStorage or old backup files) and normalises it */
export const normaliseState = (raw: unknown): TournamentState => {
  if (!raw || typeof raw !== 'object') throw new Error('Fayl tuzilishi noto\'g\'ri');
  const data = raw as Record<string, any>;
  const t = data.tournament;
  if (t !== null && (typeof t !== 'object' || typeof t.name !== 'string')) throw new Error('Turnir ma\'lumoti topilmadi');
  if (!Array.isArray(data.teams) || !Array.isArray(data.rounds)) throw new Error('Jamoalar yoki bosqichlar topilmadi');

  const teams: Team[] = data.teams.map((x: any) => {
    if (typeof x?.id !== 'string' || typeof x?.name !== 'string') throw new Error('Jamoa ma\'lumoti buzilgan');
    return { id: x.id, name: x.name, players: Array.isArray(x.players) ? x.players.filter((p: unknown) => typeof p === 'string') : [], captainName: x.captainName || undefined };
  });
  const teamIds = new Set(teams.map(x => x.id));

  const rounds: Round[] = data.rounds.map((r: any, idx: number) => ({
    index: idx,
    matches: (Array.isArray(r?.matches) ? r.matches : []).map((m: any): Match => {
      if (!teamIds.has(m?.homeTeamId)) throw new Error('O\'yindagi jamoa topilmadi');
      const events: MatchEvent[] = Array.isArray(m.events) ? m.events : legacyEvents(m as LegacyMatch);
      const match: Match = {
        id: m.id || uuidv4(),
        roundIndex: idx,
        homeTeamId: m.homeTeamId,
        awayTeamId: m.awayTeamId ?? null,
        events,
        penaltyWinnerId: m.penaltyWinnerId,
        status: m.status === 'finished' || m.status === 'bye' ? m.status : 'pending',
        winnerTeamId: undefined,
      };
      if (match.status === 'bye') match.winnerTeamId = match.homeTeamId;
      if (match.status === 'finished') {
        // Old data stored the tie-break winner directly
        const decided = decideWinner(match) ?? m.winnerTeamId;
        if (!decideWinner(match) && m.winnerTeamId) match.penaltyWinnerId = m.winnerTeamId;
        match.winnerTeamId = decided;
        if (!decided) match.status = 'pending';
      }
      return match;
    }),
  }));

  return {
    tournament: t ? { id: t.id || uuidv4(), name: t.name, playersPerTeam: Math.max(1, Number(t.playersPerTeam) || 5), createdAt: Number(t.createdAt) || Date.now() } : null,
    teams,
    rounds,
  };
};

// ---------- Demo data ----------

const DEMO_TEAMS = ['Burgutlar', 'Lochinlar', 'Sherlar', 'Yo\'lbarslar', 'Bo\'rilar', 'Qoplonlar', 'Arslonlar', 'Shunqorlar'];
const FIRST = ['Aziz', 'Jasur', 'Sardor', 'Bekzod', 'Islom', 'Doniyor', 'Umid', 'Otabek', 'Sherzod', 'Javohir', 'Behruz', 'Diyor', 'Asadbek', 'Abdulloh', 'Muhammad', 'Ozodbek', 'Shohruh', 'Firdavs', 'Temur', 'Nodir', 'Ulug\'bek', 'Akmal'];
const LAST = ['Karimov', 'Rahimov', 'Aliyev', 'To\'xtayev', 'Nazarov', 'Saidov', 'Ergashev', 'Yusupov', 'Qodirov', 'Sobirov', 'Xolmatov', 'Mirzayev', 'Toshpo\'latov', 'Ismoilov', 'Rustamov'];

export const demoTeams = (playersPerTeam: number): Team[] =>
  DEMO_TEAMS.map((name, t) => {
    const players = Array.from({ length: playersPerTeam }, (_, i) => {
      const n = t * playersPerTeam + i;
      return `${FIRST[n % FIRST.length]} ${LAST[(n * 7 + t) % LAST.length]}`;
    });
    return { id: uuidv4(), name, players, captainName: players[0] };
  });

// ---------- Where the tournament stands ----------

export type Phase =
  | { kind: 'squads'; incomplete: Team[] }
  | { kind: 'readyToDraw' }
  | { kind: 'playing'; roundIdx: number; remaining: number }
  | { kind: 'roundDone'; roundIdx: number }
  | { kind: 'finished'; championId: string };

export const tournamentPhase = (state: Pick<TournamentState, 'tournament' | 'teams' | 'rounds'>): Phase => {
  const { tournament, teams, rounds } = state;
  if (rounds.length === 0) {
    const incomplete = teams.filter(t => t.players.length < (tournament?.playersPerTeam ?? 1));
    return teams.length >= 2 && incomplete.length === 0 ? { kind: 'readyToDraw' } : { kind: 'squads', incomplete };
  }
  const champ = championId(state);
  if (champ) return { kind: 'finished', championId: champ };
  const roundIdx = rounds.length - 1;
  const remaining = rounds[roundIdx].matches.filter(m => m.status === 'pending').length;
  return remaining > 0 ? { kind: 'playing', roundIdx, remaining } : { kind: 'roundDone', roundIdx };
};
