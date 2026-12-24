import React from 'react';
import { Team } from '../types';

// Deep enough for white initials to stay readable
const PALETTE = ['#D64933', '#2E86AB', '#E0A020', '#F07A1A', '#5C6B7A', '#8E5BD6', '#9A7B1C', '#14917F', '#C2185B', '#3B5BDB', '#2F9E44', '#A0522D', '#6741D9', '#0B7285', '#E8590C', '#495057'];

export const teamColor = (name: string) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

export const teamInitials = (name: string) => {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] ?? '?';
  // Uzbek digraphs read as one letter
  const di = w.slice(0, 2).toLowerCase();
  if (['sh', 'ch', 'ng'].includes(di)) return w[0].toUpperCase() + w[1].toLowerCase();
  return (w[0] ?? '?').toUpperCase();
};

/** Shield crest generated from the team name; dashed outline when the team is not known yet */
export const Crest: React.FC<{ team?: Team | null; size?: number; muted?: boolean; className?: string }> = ({ team, size = 28, muted, className = '' }) => {
  const h = (size * 36) / 32;
  if (!team) {
    return (
      <svg width={size} height={h} viewBox="0 0 32 36" aria-hidden className={`shrink-0 ${className}`}>
        <path d="M16 1 30 6v11c0 9-6 15-14 18C8 32 2 26 2 17V6z" fill="none" stroke="currentColor" strokeDasharray="3 3" opacity=".45" />
      </svg>
    );
  }
  const initials = teamInitials(team.name);
  return (
    <svg width={size} height={h} viewBox="0 0 32 36" aria-hidden className={`shrink-0 ${muted ? 'grayscale opacity-45' : ''} ${className}`}>
      <path d="M16 1 30 6v11c0 9-6 15-14 18C8 32 2 26 2 17V6z" fill={teamColor(team.name)} />
      <path d="M16 4 27 8v9c0 7-4.6 12-11 14.6z" fill="#fff" opacity=".14" />
      <text x="16" y={initials.length > 1 ? 22 : 23} textAnchor="middle" fontFamily="Archivo Variable, sans-serif" fontSize={initials.length > 1 ? 11 : 14} fontWeight="800" fill="#fff">
        {initials}
      </text>
    </svg>
  );
};
