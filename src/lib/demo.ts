import { Match, MatchEvent, Round, Team, Tournament } from '../types';
import { buildNextRound, buildRoundOne, decideWinner, demoTeams } from './tournament';

/** A finished 8-team tournament used on the landing page; results are fixed so it reads the same every visit */
const RESULTS: [number, number, string?][] = [
  [3, 1], [2, 2, 'away'], [4, 0], [1, 2],
  [2, 1], [1, 3],
  [2, 1],
];

export interface DemoTournament {
  tournament: Tournament;
  teams: Team[];
  /** Rounds after each of the 7 matches is played, plus the empty start */
  frames: Round[][];
}

const withResult = (m: Match, team: (id: string | null) => Team | undefined, [h, a, pen]: [number, number, string?]): Match => {
  const events: MatchEvent[] = [];
  const add = (teamId: string, n: number) => {
    const players = team(teamId)!.players;
    for (let i = 0; i < n; i++) {
      events.push({ id: `${m.id}-${teamId}-${i}`, type: 'goal', teamId, player: players[(i * 2) % players.length], assist: players[(i * 2 + 1) % players.length], minute: 8 + i * 17 });
    }
  };
  add(m.homeTeamId, h);
  if (m.awayTeamId) add(m.awayTeamId, a);
  const penaltyWinnerId = pen ? (pen === 'away' ? m.awayTeamId! : m.homeTeamId) : undefined;
  const done: Match = { ...m, events, penaltyWinnerId };
  return { ...done, winnerTeamId: decideWinner(done), status: 'finished' };
};

export const buildDemo = (): DemoTournament => {
  const teams = demoTeams(5);
  const team = (id: string | null) => teams.find(t => t.id === id);
  const tournament: Tournament = { id: 'demo', name: 'Qish kubogi 2026', playersPerTeam: 5, createdAt: 0 };
  const frames: Round[][] = [];
  let rounds: Round[] = [{ index: 0, matches: buildRoundOne(teams.map(t => t.id)) }];
  frames.push(rounds);
  let played = 0;
  while (played < RESULTS.length) {
    const r = rounds.length - 1;
    const idx = rounds[r].matches.findIndex(m => m.status === 'pending');
    rounds = rounds.map((round, i) => (i === r ? { ...round, matches: round.matches.map((m, j) => (j === idx ? withResult(m, team, RESULTS[played]) : m)) } : round));
    played++;
    const last = rounds[rounds.length - 1];
    if (last.matches.every(m => m.winnerTeamId) && last.matches.length > 1) {
      rounds = [...rounds, { index: last.index + 1, matches: buildNextRound(last) }];
    }
    frames.push(rounds);
  }
  return { tournament, teams, frames };
};
