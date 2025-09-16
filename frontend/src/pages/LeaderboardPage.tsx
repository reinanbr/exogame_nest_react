import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '../components/Button';
import { Container } from '../components/Container';
import { gameApi } from '../services/gameApi';

const LeaderboardContainer = styled(Container)`
  max-width: 800px;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 3rem;
  color: #fff;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`;

const Subtitle = styled.h2`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.2rem;
  margin-bottom: 3rem;
`;

const LeaderboardSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const PodiumContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: end;
  gap: 2rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const PodiumPlace = styled.div<{ position: number }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 150px;
  
  .podium-base {
    width: 100%;
    height: ${({ position }) => {
      if (position === 1) return '120px';
      if (position === 2) return '90px';
      return '60px';
    }};
    background: ${({ position }) => {
      if (position === 1) return 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)';
      if (position === 2) return 'linear-gradient(135deg, #c0c0c0 0%, #e5e5e5 100%)';
      return 'linear-gradient(135deg, #cd7f32 0%, #daa520 100%)';
    }};
    border-radius: 12px 12px 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    font-weight: bold;
    color: #333;
    margin-top: ${({ position }) => position === 1 ? '0' : position === 2 ? '30px' : '60px'};
  }
  
  .player-info {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 1rem;
    margin-bottom: 1rem;
    width: 100%;
    color: #fff;
  }
  
  .player-name {
    font-weight: bold;
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
  }
  
  .player-score {
    font-size: 1.5rem;
    color: #667eea;
    font-weight: bold;
  }
  
  .crown {
    font-size: 2rem;
    margin-bottom: 0.5rem;
  }
`;

const RankingList = styled.div`
  margin-top: 2rem;
`;

const RankingItem = styled.div`
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
  color: #fff;
`;

const RankingPosition = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: #667eea;
  width: 50px;
  text-align: center;
`;

const RankingName = styled.div`
  flex: 1;
  text-align: left;
  font-size: 1.1rem;
  font-weight: 600;
`;

const RankingScore = styled.div`
  font-size: 1.2rem;
  font-weight: bold;
  color: #4ade80;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const LoadingText = styled.div`
  color: #fff;
  font-size: 1.2rem;
  margin: 2rem 0;
`;

const LeaderboardPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { gameCode, playerName } = location.state as { gameCode?: string; playerName?: string };
  
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!gameCode) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await gameApi.getLeaderboard(gameCode);
        if (response.data) {
          setLeaderboard(response.data);
        }
      } catch (error) {
        console.error('Erro ao buscar placar:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, [gameCode]);

  const handleNewGame = () => {
    navigate('/');
  };

  const handlePlayAgain = () => {
    navigate('/create-game');
  };

  if (isLoading) {
    return (
      <LeaderboardContainer>
        <Title>🏆 Placar Final</Title>
        <LoadingText>Carregando resultados...</LoadingText>
      </LeaderboardContainer>
    );
  }

  const topThree = leaderboard.slice(0, 3);
  const remaining = leaderboard.slice(3);

  return (
    <LeaderboardContainer>
      <Title>🏆 Placar Final</Title>
      <Subtitle>
        {gameCode && `Jogo: ${gameCode}`}
        {playerName && ` • Parabéns, ${playerName}!`}
      </Subtitle>

      <LeaderboardSection>
        {topThree.length > 0 && (
          <PodiumContainer>
            {/* Segundo lugar */}
            {topThree[1] && (
              <PodiumPlace position={2}>
                <div className="player-info">
                  <div className="player-name">{topThree[1].name}</div>
                  <div className="player-score">{topThree[1].score}</div>
                </div>
                <div className="podium-base">2</div>
              </PodiumPlace>
            )}

            {/* Primeiro lugar */}
            {topThree[0] && (
              <PodiumPlace position={1}>
                <div className="crown">👑</div>
                <div className="player-info">
                  <div className="player-name">{topThree[0].name}</div>
                  <div className="player-score">{topThree[0].score}</div>
                </div>
                <div className="podium-base">1</div>
              </PodiumPlace>
            )}

            {/* Terceiro lugar */}
            {topThree[2] && (
              <PodiumPlace position={3}>
                <div className="player-info">
                  <div className="player-name">{topThree[2].name}</div>
                  <div className="player-score">{topThree[2].score}</div>
                </div>
                <div className="podium-base">3</div>
              </PodiumPlace>
            )}
          </PodiumContainer>
        )}

        {remaining.length > 0 && (
          <RankingList>
            {remaining.map((player, index) => (
              <RankingItem key={player.id || index}>
                <RankingPosition>{index + 4}</RankingPosition>
                <RankingName>{player.name}</RankingName>
                <RankingScore>{player.score}</RankingScore>
              </RankingItem>
            ))}
          </RankingList>
        )}

        {leaderboard.length === 0 && (
          <LoadingText>Nenhum resultado encontrado</LoadingText>
        )}
      </LeaderboardSection>

      <ButtonGroup>
        <Button onClick={handlePlayAgain} size="large">
          Novo Jogo
        </Button>
        <Button onClick={handleNewGame} variant="secondary" size="large">
          Voltar ao Início
        </Button>
      </ButtonGroup>
    </LeaderboardContainer>
  );
};

export default LeaderboardPage;
