import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import toast from 'react-hot-toast';
import { Button } from '../components/Button';
import { Container } from '../components/Container';
import { gameApi } from '../services/gameApi';
import { useWebSocket } from '../hooks/useWebSocket';

const LobbyContainer = styled(Container)`
  max-width: 800px;
`;

const GameCode = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
  text-align: center;
`;

const CodeLabel = styled.h2`
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 1rem;
  opacity: 0.8;
`;

const Code = styled.div`
  font-size: 3rem;
  font-weight: bold;
  color: #667eea;
  letter-spacing: 8px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`;

const PlayersSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const PlayersTitle = styled.h3`
  color: #fff;
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  text-align: center;
`;

const PlayersList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const PlayerCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  text-align: center;
  color: #fff;
  border: 2px solid transparent;
  transition: all 0.3s ease;

  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
  }
`;

const PlayerName = styled.div`
  font-weight: 600;
  font-size: 1.1rem;
`;

const PlayerStatus = styled.div`
  font-size: 0.9rem;
  opacity: 0.7;
  margin-top: 0.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const HostLobbyPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { gameCode, hostName } = location.state as { gameCode: string; hostName: string };
  const [players, setPlayers] = useState<any[]>([]);
  const [isStarting, setIsStarting] = useState(false);

  const { isConnected, emit } = useWebSocket();

  useEffect(() => {
    if (isConnected && gameCode) {
      // Conectar como host
      emit('host-join-game', { gameCode, hostName });
    }
  }, [isConnected, gameCode, hostName, emit]);

  useEffect(() => {
    const fetchGameData = async () => {
      try {
        const response = await gameApi.getGame(gameCode);
        if (response.data) {
          setPlayers(response.data.players || []);
        }
      } catch (error) {
        console.error('Erro ao buscar dados do jogo:', error);
        toast.error('Erro ao carregar dados do jogo');
      }
    };

    fetchGameData();
    const interval = setInterval(fetchGameData, 2000); // Atualiza a cada 2 segundos

    return () => clearInterval(interval);
  }, [gameCode]);

  const handleStartGame = async () => {
    if (players.length === 0) {
      toast.error('Aguarde pelo menos um jogador!');
      return;
    }

    setIsStarting(true);
    try {
      await gameApi.startGame(gameCode);
      emit('start-game', { gameCode });
      toast.success('Jogo iniciado!');
      navigate('/host-game', { state: { gameCode, hostName } });
    } catch (error: any) {
      console.error('Erro ao iniciar jogo:', error);
      toast.error(error.response?.data?.message || 'Erro ao iniciar jogo!');
    } finally {
      setIsStarting(false);
    }
  };

  const handleGoBack = () => {
    navigate('/');
  };

  return (
    <LobbyContainer>
      <GameCode>
        <CodeLabel>Código do Jogo</CodeLabel>
        <Code>{gameCode}</Code>
      </GameCode>

      <PlayersSection>
        <PlayersTitle>
          Jogadores Conectados ({players.length})
        </PlayersTitle>
        
        {players.length === 0 ? (
          <PlayerCard>
            <PlayerName>Aguardando jogadores...</PlayerName>
            <PlayerStatus>Compartilhe o código do jogo</PlayerStatus>
          </PlayerCard>
        ) : (
          <PlayersList>
            {players.map((player, index) => (
              <PlayerCard key={player.id || index}>
                <PlayerName>{player.name}</PlayerName>
                <PlayerStatus>Pronto para jogar</PlayerStatus>
              </PlayerCard>
            ))}
          </PlayersList>
        )}
      </PlayersSection>

      <ButtonGroup>
        <Button 
          onClick={handleStartGame}
          disabled={players.length === 0 || isStarting}
          size="large"
        >
          {isStarting ? 'Iniciando...' : 'Iniciar Jogo'}
        </Button>
        
        <Button 
          variant="secondary" 
          onClick={handleGoBack}
          size="large"
        >
          Voltar
        </Button>
      </ButtonGroup>
    </LobbyContainer>
  );
};

export default HostLobbyPage;
