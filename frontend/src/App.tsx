import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { GlobalStyle } from './styles/GlobalStyles';

// Pages
import HomePage from './pages/HomePage';
import CreateGamePage from './pages/CreateGamePage';
import JoinGamePage from './pages/JoinGamePage';
import HostLobbyPage from './pages/HostLobbyPage';
import PlayerLobbyPage from './pages/PlayerLobbyPage';
import HostGamePage from './pages/HostGamePage';
import PlayerGamePage from './pages/PlayerGamePage';
import LeaderboardPage from './pages/LeaderboardPage';

function App() {
  return (
    <>
      <GlobalStyle />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '50px',
            padding: '16px',
          },
        }}
        containerClassName="toaster-container"
      />
      
      <Router>
        <Routes>
          {/* Página inicial */}
          <Route path="/" element={<HomePage />} />
          
          {/* Criação de jogo - Host */}
          <Route path="/create" element={<CreateGamePage />} />
          <Route path="/host/:gameCode/lobby" element={<HostLobbyPage />} />
          <Route path="/host/:gameCode/game" element={<HostGamePage />} />
          
          {/* Entrada de jogador */}
          <Route path="/join" element={<JoinGamePage />} />
          <Route path="/player/:gameCode/lobby" element={<PlayerLobbyPage />} />
          <Route path="/player/:gameCode/game" element={<PlayerGamePage />} />
          
          {/* Resultado final */}
          <Route path="/game/:gameCode/leaderboard" element={<LeaderboardPage />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
