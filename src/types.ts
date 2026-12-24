export type MatchStatus = 'pending' | 'finished' | 'bye';

export type EventType = 'goal' | 'yellow' | 'red';

export interface MatchEvent {
  id: string;
  type: EventType;
  teamId: string;
  /** Player name; empty when the scorer was not recorded */
  player: string;
  /** Only for goals */
  assist?: string;
  minute?: number;
}

export interface Match {
  id: string;
  roundIndex: number;
  homeTeamId: string;
  awayTeamId: string | null; // null means the home team advances without playing
  events: MatchEvent[];
  /** Set when the match ended level and was decided on penalties */
  penaltyWinnerId?: string;
  winnerTeamId?: string;
  status: MatchStatus;
}

export interface Round {
  index: number;
  matches: Match[];
}

export interface Team {
  id: string;
  name: string;
  players: string[];
  captainName?: string;
}

export interface Tournament {
  id: string;
  name: string;
  playersPerTeam: number;
  createdAt: number;
}

export interface TournamentState {
  tournament: Tournament | null;
  teams: Team[];
  rounds: Round[];
}
