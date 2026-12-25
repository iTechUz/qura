import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Home, Users, Swords, BarChart3, Send, MonitorPlay } from 'lucide-react';
import { useTournamentStore } from '../store';
import { tournamentPhase } from '../lib/tournament';
import { Ball } from './landing/fx';

const NAV = [
  { to: '/turnir', label: 'Turnir', icon: Home },
  { to: '/teams', label: 'Jamoalar', icon: Users },
  { to: '/bracket', label: 'O\'yinlar', icon: Swords },
  { to: '/stats', label: 'Statistika', icon: BarChart3 },
  { to: '/share', label: 'Ulashish', icon: Send },
];

const Logo: React.FC = () => (
  <Link to="/" aria-label="EduCup bosh sahifasi" className="flex items-center gap-2.5 text-white">
    <Ball size={26} />
    <span className="font-wide text-[21px] font-extrabold tracking-[-0.02em]">EduCup</span>
  </Link>
);

/** Small dot on a nav item when that section is where the next action is */
const useAttention = () => {
  const state = useTournamentStore();
  const phase = tournamentPhase(state);
  if (!state.tournament) return '/turnir';
  if (phase.kind === 'squads') return '/teams';
  if (phase.kind === 'readyToDraw' || phase.kind === 'playing' || phase.kind === 'roundDone') return '/bracket';
  return '/share';
};

export const Layout: React.FC = () => {
  const tournament = useTournamentStore(s => s.tournament);
  const hasRounds = useTournamentStore(s => s.rounds.length > 0);
  const attention = useAttention();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-turf px-4 py-7 text-white lg:flex">
        <div className="mb-8 px-2.5"><Logo /></div>
        {tournament && (
          <Link to="/turnir" className="mb-6 rounded-xl bg-white/8 px-3.5 py-3 hover:bg-white/12">
            <p className="text-[12px] text-white/55">Joriy turnir</p>
            <p className="truncate text-[15px] font-bold">{tournament.name}</p>
          </Link>
        )}
        <nav className="flex flex-col gap-1" aria-label="Asosiy menyu">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${
                  isActive ? 'bg-white text-ink font-bold' : 'font-medium text-white/70 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon size={18} strokeWidth={1.9} />
              {label}
              {attention === to && <span className="ml-auto size-2 rounded-full bg-whistle" aria-label="Keyingi qadam shu yerda" />}
            </NavLink>
          ))}
        </nav>
        <div className="flex-1" />
        {hasRounds && (
          <a href="#/screen" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg border border-white/15 px-3 py-2.5 text-[14px] font-medium text-white/80 hover:bg-white/8 hover:text-white">
            <MonitorPlay size={18} strokeWidth={1.9} />
            Katta ekranga chiqarish
          </a>
        )}
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 bg-turf px-4 text-white lg:hidden">
          <Logo />
          {tournament && <span className="truncate text-[14px] font-semibold text-white/75">{tournament.name}</span>}
        </header>
        <main className="flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-9 lg:pt-8 lg:pb-12">
          <Outlet />
        </main>
      </div>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper lg:hidden" aria-label="Asosiy menyu">
        <div className="grid grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${isActive ? 'text-pitch' : 'text-muted'}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute inset-x-5 top-0 h-[3px] rounded-b-full bg-pitch" />}
                  <span className="relative">
                    <Icon size={21} strokeWidth={isActive ? 2.3 : 1.8} />
                    {attention === to && !isActive && <span className="absolute -right-1 -top-0.5 size-2 rounded-full bg-whistle ring-2 ring-paper" />}
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
