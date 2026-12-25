import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { Match, MatchEvent, TournamentState } from './types';
import { buildNextRound, buildRoundOne, decideWinner, demoTeams, MAX_TEAMS, normaliseState } from './lib/tournament';

interface TournamentActions {
  initTournament: (name: string, playersPerTeam: number) => void;
  renameTournament: (name: string) => void;
  deleteTournament: () => void;
  addTeam: (name: string) => void;
  seedTeams: () => void;
  removeTeam: (id: string) => void;
  renameTeam: (id: string, name: string) => boolean;
  updateTeamPlayers: (id: string, players: string[]) => void;
  setTeamCaptain: (id: string, playerName: string) => void;
  /** Starts the tournament with the exact order the draw produced */
  startTournament: (drawOrder: string[]) => void;
  /**
   * Saves a result. When the winner changes and later rounds exist,
   * those rounds are removed so they can be rebuilt from the new winner.
   */
  saveResult: (roundIdx: number, matchId: string, events: MatchEvent[], penaltyWinnerId?: string) => void;
  generateNextRound: () => void;
  importTournamentData: (data: unknown) => void;
}

export type Store = TournamentState & TournamentActions;

export const useTournamentStore = create<Store>()(
  persist(
    (set, get) => ({
      tournament: null,
      teams: [],
      rounds: [],

      initTournament: (name, playersPerTeam) => set({
        tournament: { id: uuidv4(), name, playersPerTeam: Math.max(1, playersPerTeam || 5), createdAt: Date.now() },
        teams: [],
        rounds: [],
      }),

      renameTournament: (name) => set(state => ({
        tournament: state.tournament ? { ...state.tournament, name } : null,
      })),

      deleteTournament: () => set({ tournament: null, teams: [], rounds: [] }),

      addTeam: (name) => {
        const { teams, rounds } = get();
        if (rounds.length > 0 || teams.length >= MAX_TEAMS) return;
        if (teams.some(t => t.name.toLowerCase() === name.toLowerCase())) return;
        set({ teams: [...teams, { id: uuidv4(), name, players: [] }] });
      },

      seedTeams: () => {
        const { rounds, tournament } = get();
        if (rounds.length > 0 || !tournament) return;
        set({ teams: demoTeams(tournament.playersPerTeam) });
      },

      renameTeam: (id, name) => {
        const clean = name.trim().replace(/\s+/g, ' ');
        const { teams } = get();
        if (!clean || teams.some(t => t.id !== id && t.name.toLowerCase() === clean.toLowerCase())) return false;
        set({ teams: teams.map(t => (t.id === id ? { ...t, name: clean } : t)) });
        return true;
      },

      removeTeam: (id) => set(state => (state.rounds.length > 0 ? state : { teams: state.teams.filter(t => t.id !== id) })),

      updateTeamPlayers: (id, players) => set(state => ({
        teams: state.teams.map(t => (t.id === id ? { ...t, players } : t)),
      })),

      setTeamCaptain: (id, playerName) => set(state => ({
        teams: state.teams.map(t => (t.id === id ? { ...t, captainName: playerName || undefined } : t)),
      })),

      startTournament: (drawOrder) => {
        const { teams, tournament, rounds } = get();
        if (!tournament || rounds.length > 0 || teams.length < 2) return;
        if (teams.some(t => t.players.length < tournament.playersPerTeam)) return;
        const ids = new Set(teams.map(t => t.id));
        if (drawOrder.length !== teams.length || drawOrder.some(id => !ids.has(id))) return;
        set({ rounds: [{ index: 0, matches: buildRoundOne(drawOrder) }] });
      },

      saveResult: (roundIdx, matchId, events, penaltyWinnerId) => set(state => {
        const round = state.rounds[roundIdx];
        const old = round?.matches.find(m => m.id === matchId);
        if (!old || old.status === 'bye') return state;
        const draft: Match = { ...old, events, penaltyWinnerId };
        const winner = decideWinner(draft);
        if (!winner) return state;
        // Penalties only matter on a draw
        if (decideWinner({ ...draft, penaltyWinnerId: undefined })) draft.penaltyWinnerId = undefined;
        const updated: Match = { ...draft, winnerTeamId: winner, status: 'finished' };
        const winnerChanged = old.status === 'finished' && old.winnerTeamId !== winner;
        const rounds = state.rounds
          .slice(0, winnerChanged ? roundIdx + 1 : state.rounds.length)
          .map((r, i) => (i === roundIdx ? { ...r, matches: r.matches.map(m => (m.id === matchId ? updated : m)) } : r));
        return { rounds };
      }),

      generateNextRound: () => {
        const { rounds } = get();
        const last = rounds[rounds.length - 1];
        if (!last || last.matches.length === 1) return;
        if (last.matches.some(m => !m.winnerTeamId)) return;
        set({ rounds: [...rounds, { index: last.index + 1, matches: buildNextRound(last) }] });
      },

      importTournamentData: (data) => set(normaliseState(data)),
    }),
    {
      name: 'educup-storage',
      version: 2,
      // Version 0 stored scores and scorer lists on each match; convert them to events
      migrate: (persisted) => {
        try {
          return normaliseState(persisted);
        } catch {
          return { tournament: null, teams: [], rounds: [] };
        }
      },
      partialize: ({ tournament, teams, rounds }) => ({ tournament, teams, rounds }),
    }
  )
);

// Keep the projector tab in sync with the tab where results are entered
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === 'educup-storage') useTournamentStore.persist.rehydrate();
  });
}
