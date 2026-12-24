import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Teams } from './pages/Teams';
import { Bracket } from './pages/Bracket';
import { Stats } from './pages/Stats';
import { Share } from './pages/Share';
import { Screen } from './pages/Screen';
import { useTournamentStore } from './store';

/** Pages that only make sense once a tournament exists */
const RequireTournament: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const tournament = useTournamentStore(s => s.tournament);
  return tournament ? children : <Navigate to="/" replace />;
};

const App: React.FC = () => (
  <HashRouter>
    <Routes>
      <Route path="screen" element={<RequireTournament><Screen /></RequireTournament>} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="teams" element={<RequireTournament><Teams /></RequireTournament>} />
        <Route path="bracket" element={<RequireTournament><Bracket /></RequireTournament>} />
        <Route path="stats" element={<RequireTournament><Stats /></RequireTournament>} />
        <Route path="share" element={<RequireTournament><Share /></RequireTournament>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </HashRouter>
);

export default App;
