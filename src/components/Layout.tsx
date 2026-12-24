import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, Users, GitFork, BarChart3, Send, MonitorPlay } from 'lucide-react';
import { useTournamentStore } from '../store';

const NAV = [
  { to: '/', label: 'Turnir', icon: Home },
  { to: '/teams', label: 'Jamoalar', icon: Users },
  { to: '/bracket', label: 'Jadval', icon: GitFork },
  { to: '/stats', label: 'Statistika', icon: BarChart3 },
  { to: '/share', label: 'Telegram', icon: Send },
];

const Logo = () => (
  <div className="flex items-center gap-2.5">
    <span className="relative size-[26px] rounded-full bg-pitch">
      <span className="absolute inset-[7px] rounded-full border-2 border-white" />
    </span>
    <span className="font-wide text-[22px] font-extrabold tracking-[-0.02em]">EduCup</span>
  </div>
);

export const Layout: React.FC = () => {
  const tournament = useTournamentStore(s => s.tournament);
  const hasRounds = useTournamentStore(s => s.rounds.length > 0);
  const { pathname } = useLocation();
  const current = NAV.find(n => n.to === pathname)?.label ?? 'EduCup';

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="hidden lg:flex sticky top-0 h-dvh flex-col gap-1 border-r border-line bg-paper px-4 py-7">
        <div className="px-2.5 mb-7"><Logo /></div>
        <nav className="flex flex-col gap-1" aria-label="Asosiy menyu">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${
                  isActive ? 'bg-chalk font-bold text-ink shadow-[inset_3px_0_0_var(--color-pitch)]' : 'font-medium text-muted hover:text-ink'
                }`
              }
            >
              <Icon size={18} strokeWidth={1.9} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex-1" />
        {hasRounds && (
          <a href="#/screen" target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-muted hover:text-ink">
            <MonitorPlay size={18} strokeWidth={1.9} />
            Ekranga chiqarish
          </a>
        )}
        {tournament && (
          <div className="rounded-lg border border-line px-3.5 py-3 text-[13px] text-muted">
            <b className="block truncate text-[14px] text-ink">{tournament.name}</b>
            {tournament.playersPerTeam}×{tournament.playersPerTeam} format
          </div>
        )}
      </aside>

      <div className="min-w-0 flex flex-col min-h-dvh">
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur">
          <Logo />
          <span className="text-[14px] font-semibold text-muted">{current}</span>
        </header>
        <main className="flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-9 lg:pt-8 lg:pb-12">
          <Outlet />
        </main>
      </div>

      <nav className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-safe" aria-label="Asosiy menyu">
        <div className="grid grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${isActive ? 'text-pitch' : 'text-muted'}`}
            >
              {({ isActive }) => (
                <>
                  <Icon size={21} strokeWidth={isActive ? 2.3 : 1.8} />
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
