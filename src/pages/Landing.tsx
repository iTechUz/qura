import React from 'react';
import { useTournamentStore } from '../store';
import { buildDemo } from '../lib/demo';
import { Hero } from '../components/landing/Hero';
import { Scoreboard } from '../components/landing/Scoreboard';
import { TacticsBoard } from '../components/landing/TacticsBoard';
import { Sideline } from '../components/landing/Sideline';
import { TelegramFeed } from '../components/landing/TelegramFeed';
import { RefereeCards } from '../components/landing/RefereeCards';
import { Newspaper } from '../components/landing/Newspaper';
import { GoalFinale } from '../components/landing/GoalFinale';
import { StandsFooter, StickyNav } from '../components/landing/Chrome';

/**
 * Marketing page. Every section borrows a different object from match day:
 * night stadium, TV scoreboard, coach's chalkboard, touchline clipboard,
 * a Telegram channel, referee cards, the sports paper and the goal itself.
 */
export const Landing: React.FC = () => {
  const hasTournament = useTournamentStore(s => !!s.tournament);
  const demo = React.useMemo(buildDemo, []);
  const cta = hasTournament ? 'Turnirni davom ettirish' : 'Turnir yaratish';

  return (
    <div className="bg-[#04110a] text-ink">
      <StickyNav cta={cta} />
      <Hero demo={demo} cta={cta} hasTournament={hasTournament} />
      <Scoreboard demo={demo} />
      <TacticsBoard />
      <Sideline demo={demo} />
      <TelegramFeed demo={demo} />
      <RefereeCards />
      <Newspaper />
      <GoalFinale cta={cta} />
      <StandsFooter />
    </div>
  );
};
