import { Round, Team, Tournament, TournamentState } from '../types';
import { championId, getTournamentStats, roundName, score } from './tournament';

// Plain text only: t.me/share does not render Markdown, so asterisks would show up literally.

const teamName = (teams: Team[], id: string | null | undefined) => teams.find(t => t.id === id)?.name ?? '—';

export const formatTeamsMessage = (tournament: Tournament, teams: Team[]): string => {
  const lines = [`🏆 ${tournament.name}: ishtirokchilar`, ''];
  teams.forEach((team, idx) => {
    lines.push(`${idx + 1}. ${team.name}`);
    if (team.players.length > 0) {
      lines.push(`   ${team.players.map(p => (p === team.captainName ? `${p} (sardor)` : p)).join(', ')}`);
    }
  });
  return lines.join('\n');
};

export const formatRoundMessage = (tournament: Tournament, round: Round, teams: Team[]): string => {
  const lines = [`⚽️ ${tournament.name}`, `${roundName(round.index, teams.length)} natijalari`, ''];
  round.matches.forEach(match => {
    const home = teamName(teams, match.homeTeamId);
    if (!match.awayTeamId) {
      lines.push(`${home} keyingi bosqichga o'yinsiz o'tdi`);
      return;
    }
    const away = teamName(teams, match.awayTeamId);
    if (match.status !== 'finished') {
      lines.push(`${home} — ${away}: hali o'ynalmadi`);
      return;
    }
    const [h, a] = score(match);
    const pens = match.penaltyWinnerId ? ` (penaltida ${teamName(teams, match.penaltyWinnerId)})` : '';
    lines.push(`${home} ${h}:${a} ${away}${pens}`);
    const scorers = match.events.filter(e => e.type === 'goal' && e.player).map(e => e.player);
    if (scorers.length) lines.push(`   ⚽ ${scorers.join(', ')}`);
  });
  return lines.join('\n');
};

export const formatChampionMessage = (state: TournamentState): string => {
  const { tournament, teams, rounds } = state;
  const champ = championId(state);
  if (!tournament || !champ) return '';
  const { topScorers } = getTournamentStats(rounds, teams);
  const lines = [`🏆 ${tournament.name} yakunlandi!`, '', `Chempion: ${teamName(teams, champ)}`];
  if (topScorers[0]) lines.push(`Eng ko'p gol: ${topScorers[0].name} (${topScorers[0].goals})`);
  lines.push('', 'Barcha ishtirokchilarga rahmat!');
  return lines.join('\n');
};

// The url parameter is the one Telegram requires; the whole message goes there
export const telegramShareUrl = (text: string) => `https://t.me/share/url?url=${encodeURIComponent(text)}`;

// ---------- Files ----------

export const downloadBlob = (blob: Blob, fileName: string) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

const safeName = (name: string) => name.trim().replace(/[^\p{L}\p{N}]+/gu, '_') || 'turnir';

const toCsv = (rows: (string | number)[][]) =>
  '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');

export const exportBackup = (state: TournamentState) => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `${safeName(state.tournament?.name ?? 'turnir')}_zaxira.json`);
};

export const exportMatchesCsv = (tournament: Tournament, teams: Team[], rounds: Round[]) => {
  const rows: (string | number)[][] = [['Bosqich', 'Uy jamoasi', 'Mehmon jamoa', 'Hisob', 'G\'olib', 'Gol urganlar']];
  rounds.forEach(r => r.matches.forEach(m => {
    if (!m.awayTeamId) return;
    const [h, a] = score(m);
    rows.push([
      roundName(r.index, teams.length),
      teamName(teams, m.homeTeamId),
      teamName(teams, m.awayTeamId),
      m.status === 'finished' ? `${h}:${a}${m.penaltyWinnerId ? ' (pen.)' : ''}` : '',
      m.status === 'finished' ? teamName(teams, m.winnerTeamId) : '',
      m.events.filter(e => e.type === 'goal' && e.player).map(e => `${e.player} (${teamName(teams, e.teamId)})`).join('; '),
    ]);
  }));
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `${safeName(tournament.name)}_oyinlar.csv`);
};

export const exportPlayersCsv = (tournament: Tournament, teams: Team[], rounds: Round[]) => {
  const { allPlayers } = getTournamentStats(rounds, teams);
  const rows: (string | number)[][] = [['O\'yinchi', 'Jamoa', 'Gol', 'Golli pas', 'Sariq', 'Qizil']];
  [...allPlayers]
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.name.localeCompare(b.name))
    .forEach(p => rows.push([p.name, teamName(teams, p.teamId), p.goals, p.assists, p.yellowCards, p.redCards]));
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `${safeName(tournament.name)}_oyinchilar.csv`);
};
