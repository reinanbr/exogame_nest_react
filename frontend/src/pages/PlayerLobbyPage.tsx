import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import toast from 'react-hot-toast';
import { Button } from '../components/Button';
import { Container } from '../components/Container';
import { gameApi } from '../services/gameApi';
import { useWebSocket } from '../hooks/useWebSocket';

const LobbyContainer = styled(Container)`
  max-width: 600px;
  text-align: center;
`;

const GameInfo = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const GameCode = styled.h2`
  font-size: 2.5rem;
  color: #667eea;
  letter-spacing: 4px;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`;

const PlayerName = styled.h3`
  color: #fff;
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
`;

const StatusText = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
  margin-bottom: 2rem;
`;

const PlayersSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const PlayersTitle = styled.h4`
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 1rem;
`;

const PlayersList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
`;

const PlayerTag = styled.span`
  background: rgba(102, 126, 234, 0.3);
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  border: 1px solid rgba(102, 126, 234, 0.5);
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #667eea;
  animation: spin 1s ease-in-out infinite;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const PlayerLobbyPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { gameCode, playerName, playerId } = location.state as {
    gameCode: string;
    playerName: string;
    playerId: string;
  };

  const [players, setPlayers] = useState<any[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { isConnected, emit, on } = useWebSocket();

  useEffect(() => {
    if (isConnected && gameCode && playerName) {
      // Conectar como jogador
      emit('player-join-game', { gameCode, playerName });
    }
  }, [isConnected, gameCode, playerName, emit]);

  useEffect(() => {
    const cleanup = on({
      onGameStarted: () => {
        setGameStarted(true);
        toast.success('O jogo começou!');
        navigate('/player-game', {
          state: { gameCode, playerName, playerId }
        });
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });

    return cleanup;
  }, [on, navigate, gameCode, playerName, playerId]);

  useEffect(() => {
    const fetchGameData = async () => {
      try {
        const response = await gameApi.getGame(gameCode);
        if (response.data) {
          setPlayers(response.data.players || []);
          
          // Verificar se o jogo já começou
          if (response.data.status === 'in_progress') {
            setGameStarted(true);
            navigate('/player-game', {
              state: { gameCode, playerName, playerId }
            });
          }
        }
      } catch (error) {
        console.error('Erro ao buscar dados do jogo:', error);
        toast.error('Erro ao carregar dados do jogo');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGameData();
    const interval = setInterval(fetchGameData, 2000);

    return () => clearInterval(interval);
  }, [gameCode, navigate, playerName, playerId]);

  const handleLeaveGame = () => {
    toast.success('Saindo do jogo...');
    navigate('/');
  };

  if (gameStarted) {
    return (
      <LobbyContainer>
        <StatusText>O jogo está começando...</StatusText>
        <LoadingSpinner />
      </LobbyContainer>
    );
  }

  return (
    <LobbyContainer>
      <GameInfo>
        <GameCode>{gameCode}</GameCode>
        <PlayerName>Olá, {playerName}!</PlayerName>
        <StatusText>
          {isLoading ? (
            <>Carregando... <LoadingSpinner /></>
          ) : (
            'Aguardando o host iniciar o jogo'
          )}
        </StatusText>
      </GameInfo>

      <PlayersSection>
        <PlayersTitle>
          Jogadores na sala ({players.length})
        </PlayersTitle>
        
        {players.length === 0 ? (
          <StatusText>Carregando jogadores...</StatusText>
        ) : (
          <PlayersList>
            {players.map((player, index) => (
              <PlayerTag key={player.id || index}>
                {player.name}
              </PlayerTag>
            ))}
          </PlayersList>
        )}
      </PlayersSection>

      <Button variant="secondary" onClick={handleLeaveGame}>
        Sair do Jogo
      </Button>
    </LobbyContainer>
  );
};

export default PlayerLobbyPage;
