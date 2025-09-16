import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import toast from 'react-hot-toast';
import { Button } from '../components/Button';
import { Container } from '../components/Container';
import { gameApi } from '../services/gameApi';
import { useWebSocket } from '../hooks/useWebSocket';

const GameContainer = styled(Container)`
  max-width: 800px;
  text-align: center;
`;

const QuestionSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const QuestionNumber = styled.h2`
  color: #667eea;
  font-size: 1.3rem;
  margin-bottom: 1rem;
`;

const Question = styled.h3`
  color: #fff;
  font-size: 1.6rem;
  margin-bottom: 2rem;
  line-height: 1.4;
`;

const OptionsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const OptionButton = styled(Button)<{ selected?: boolean }>`
  padding: 1.5rem;
  font-size: 1.1rem;
  text-align: left;
  border-radius: 12px;
  background: ${({ selected }) => 
    selected 
      ? 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)'
      : 'rgba(255, 255, 255, 0.1)'
  };
  
  &:hover {
    background: ${({ selected }) => 
      selected 
        ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)'
        : 'rgba(255, 255, 255, 0.2)'
    };
  }
  
  &:disabled {
    opacity: 0.6;
  }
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
  margin-bottom: 1rem;
`;

const StatusSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const StatusText = styled.div`
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 1rem;
`;

const PlayerScore = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.5rem;
`;

const ScoreLabel = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
`;

const WaitingMessage = styled.div`
  color: #fff;
  font-size: 1.1rem;
  opacity: 0.8;
  margin: 2rem 0;
`;

const PlayerGamePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { gameCode, playerName, playerId } = location.state as {
    gameCode: string;
    playerName: string;
    playerId: string;
  };

  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [hasAnswered, setHasAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isQuestionActive, setIsQuestionActive] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [isGameFinished, setIsGameFinished] = useState(false);

  const { isConnected, emit, on } = useWebSocket();

  useEffect(() => {
    if (isConnected && gameCode && playerName) {
      emit('player-join-game', { gameCode, playerName });
    }
  }, [isConnected, gameCode, playerName, emit]);

  useEffect(() => {
    const cleanup = on({
      onQuestionChanged: (data) => {
        setCurrentQuestion(data.question);
        setTimeLeft(30);
        setIsQuestionActive(true);
        setHasAnswered(false);
        setSelectedAnswer('');
      },
      onGameFinished: () => {
        setIsGameFinished(true);
        toast.success('Jogo finalizado!');
        navigate('/leaderboard', { state: { gameCode, playerName } });
      },
      onAnswerSubmitted: (data) => {
        if (data.success) {
          setPlayerScore(prev => prev + data.answer.pointsEarned);
          toast.success(`+${data.answer.pointsEarned} pontos!`);
        }
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });

    return cleanup;
  }, [on, navigate, gameCode, playerName]);

  useEffect(() => {
    if (isQuestionActive && timeLeft > 0 && !hasAnswered) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && isQuestionActive && !hasAnswered) {
      setIsQuestionActive(false);
      setHasAnswered(true);
      toast.error('Tempo esgotado!');
    }
  }, [timeLeft, isQuestionActive, hasAnswered]);

  const handleAnswerSelect = (answer: string) => {
    if (hasAnswered || !isQuestionActive) return;
    
    setSelectedAnswer(answer);
    setHasAnswered(true);
    setIsQuestionActive(false);
    
    const timeToAnswer = 30 - timeLeft;
    
    // Submeter resposta
    gameApi.submitAnswer({
      gameCode,
      playerId,
      questionIndex: 0, // Será corrigido pelo backend
      selectedAnswer: answer,
      timeToAnswer,
    }).catch(error => {
      console.error('Erro ao submeter resposta:', error);
      toast.error('Erro ao submeter resposta');
    });

    emit('submit-answer', {
      gameCode,
      playerId,
      selectedAnswer: answer,
      timeToAnswer,
    });
  };

  if (isGameFinished) {
    return (
      <GameContainer>
        <StatusSection>
          <StatusText>Jogo finalizado!</StatusText>
          <StatusText>Redirecionando para o placar...</StatusText>
        </StatusSection>
      </GameContainer>
    );
  }

  if (!currentQuestion) {
    return (
      <GameContainer>
        <StatusSection>
          <StatusText>Olá, {playerName}!</StatusText>
          <PlayerScore>{playerScore}</PlayerScore>
          <ScoreLabel>Pontos</ScoreLabel>
          <WaitingMessage>
            Aguardando a próxima pergunta...
          </WaitingMessage>
        </StatusSection>
      </GameContainer>
    );
  }

  return (
    <GameContainer>
      <StatusSection>
        <StatusText>{playerName}</StatusText>
        <PlayerScore>{playerScore}</PlayerScore>
        <ScoreLabel>Pontos</ScoreLabel>
      </StatusSection>

      <QuestionSection>
        <QuestionNumber>Pergunta</QuestionNumber>
        <Question>{currentQuestion.question}</Question>

        {isQuestionActive && !hasAnswered && (
          <>
            <TimerText>{timeLeft}s</TimerText>
            <Timer timeLeft={timeLeft} totalTime={30} />
          </>
        )}

        {hasAnswered ? (
          <StatusText>
            {selectedAnswer ? 
              `Você respondeu: ${selectedAnswer}` : 
              'Tempo esgotado! Aguarde o resultado...'
            }
          </StatusText>
        ) : (
          <OptionsGrid>
            {currentQuestion.options.map((option: string, index: number) => (
              <OptionButton
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={hasAnswered || !isQuestionActive}
                selected={selectedAnswer === option}
              >
                {String.fromCharCode(65 + index)}. {option}
              </OptionButton>
            ))}
          </OptionsGrid>
        )}
      </QuestionSection>
    </GameContainer>
  );
};

export default PlayerGamePage;
