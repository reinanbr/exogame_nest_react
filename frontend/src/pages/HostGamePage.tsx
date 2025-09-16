import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import toast from 'react-hot-toast';
import { Button } from '../components/Button';
import { Container } from '../components/Container';
import { gameApi } from '../services/gameApi';
import { useWebSocket } from '../hooks/useWebSocket';

const GameContainer = styled(Container)`
  max-width: 1000px;
`;

const QuestionSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
  text-align: center;
`;

const QuestionNumber = styled.h2`
  color: #667eea;
  font-size: 1.5rem;
  margin-bottom: 1rem;
`;

const Question = styled.h3`
  color: #fff;
  font-size: 1.8rem;
  margin-bottom: 2rem;
  line-height: 1.4;
`;

const OptionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const Option = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  color: #fff;
  font-size: 1.1rem;
  border: 2px solid transparent;
  transition: all 0.3s ease;
`;

const Timer = styled.div<{ timeLeft: number; totalTime: number }>`
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  overflow: hidden;
  margin: 2rem 0;
  
  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${({ timeLeft, totalTime }) => (timeLeft / totalTime) * 100}%;
    background: ${({ timeLeft, totalTime }) => {
      const percentage = timeLeft / totalTime;
      if (percentage > 0.6) return '#4ade80';
      if (percentage > 0.3) return '#f59e0b';
      return '#ef4444';
    }};
    border-radius: 4px;
    transition: width 1s linear;
  }
`;

const TimerText = styled.div`
  color: #fff;
  font-size: 2rem;
  font-weight: bold;
  text-align: center;
  margin-bottom: 1rem;
`;

const PlayerStats = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const StatsTitle = styled.h4`
  color: #fff;
  font-size: 1.3rem;
  margin-bottom: 1rem;
  text-align: center;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  text-align: center;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  color: #fff;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #667eea;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  opacity: 0.8;
  margin-top: 0.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const HostGamePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { gameCode, hostName } = location.state as { gameCode: string; hostName: string };
  
  const [game, setGame] = useState<any>(null);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isQuestionActive, setIsQuestionActive] = useState(false);
  const [players, setPlayers] = useState<any[]>([]);
  const [answeredCount, setAnsweredCount] = useState(0);

  const { isConnected, emit, on } = useWebSocket();

  useEffect(() => {
    if (isConnected && gameCode) {
      emit('host-join-game', { gameCode, hostName });
    }
  }, [isConnected, gameCode, hostName, emit]);

  useEffect(() => {
    const cleanup = on({
      onQuestionChanged: (data) => {
        setCurrentQuestion(data.question);
        setTimeLeft(30);
        setIsQuestionActive(true);
        setAnsweredCount(0);
      },
      onGameFinished: () => {
        toast.success('Jogo finalizado!');
        navigate('/leaderboard', { state: { gameCode } });
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });

    return cleanup;
  }, [on, navigate, gameCode]);

  useEffect(() => {
    const fetchGameData = async () => {
      try {
        const response = await gameApi.getGame(gameCode);
        if (response.data) {
          setGame(response.data);
          setPlayers(response.data.players || []);
          
          // Se há pergunta atual, exibir
          if (response.data.currentQuestion) {
            setCurrentQuestion(response.data.currentQuestion);
          }
        }
      } catch (error) {
        console.error('Erro ao buscar dados do jogo:', error);
      }
    };

    fetchGameData();
    const interval = setInterval(fetchGameData, 3000);

    return () => clearInterval(interval);
  }, [gameCode]);

  useEffect(() => {
    if (isQuestionActive && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && isQuestionActive) {
      setIsQuestionActive(false);
    }
  }, [timeLeft, isQuestionActive]);

  const handleNextQuestion = async () => {
    try {
      await gameApi.nextQuestion(gameCode);
      emit('next-question', { gameCode });
    } catch (error: any) {
      console.error('Erro ao avançar pergunta:', error);
      toast.error(error.response?.data?.message || 'Erro ao avançar pergunta');
    }
  };

  const handleFinishGame = async () => {
    try {
      await gameApi.finishGame(gameCode);
      emit('finish-game', { gameCode });
      navigate('/leaderboard', { state: { gameCode } });
    } catch (error: any) {
      console.error('Erro ao finalizar jogo:', error);
      toast.error(error.response?.data?.message || 'Erro ao finalizar jogo');
    }
  };

  if (!game) {
    return (
      <GameContainer>
        <div style={{ color: '#fff', textAlign: 'center' }}>
          Carregando jogo...
        </div>
      </GameContainer>
    );
  }

  return (
    <GameContainer>
      <QuestionSection>
        {currentQuestion ? (
          <>
            <QuestionNumber>
              Pergunta {(game.currentQuestionIndex || 0) + 1} de {game.totalQuestions || 0}
            </QuestionNumber>
            <Question>{currentQuestion.question}</Question>
            
            <OptionsGrid>
              {currentQuestion.options.map((option: string, index: number) => (
                <Option key={index}>
                  {String.fromCharCode(65 + index)}. {option}
                </Option>
              ))}
            </OptionsGrid>

            {isQuestionActive && (
              <>
                <TimerText>{timeLeft}s</TimerText>
                <Timer timeLeft={timeLeft} totalTime={30} />
              </>
            )}
          </>
        ) : (
          <div>
            <Question>Aguardando primeira pergunta...</Question>
            <Button onClick={handleNextQuestion} size="large">
              Iniciar Primeira Pergunta
            </Button>
          </div>
        )}
      </QuestionSection>

      <PlayerStats>
        <StatsTitle>Estatísticas da Rodada</StatsTitle>
        <StatsGrid>
          <StatCard>
            <StatValue>{players.length}</StatValue>
            <StatLabel>Jogadores</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{answeredCount}</StatValue>
            <StatLabel>Responderam</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{players.length - answeredCount}</StatValue>
            <StatLabel>Aguardando</StatLabel>
          </StatCard>
        </StatsGrid>
      </PlayerStats>

      <ButtonGroup>
        {currentQuestion && !isQuestionActive && (
          <Button onClick={handleNextQuestion} size="large">
            Próxima Pergunta
          </Button>
        )}
        
        <Button 
          onClick={handleFinishGame} 
          variant="danger" 
          size="large"
        >
          Finalizar Jogo
        </Button>
      </ButtonGroup>
    </GameContainer>
  );
};

export default HostGamePage;
