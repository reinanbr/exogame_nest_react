import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Container,
  Card,
  Title,
  Subtitle,
  Button,
  Input,
  FlexContainer,
  LoadingSpinner,
} from '../styles/GlobalStyles';
import { GameAPI } from '../services/api';
import styled from 'styled-components';

const CreateGamePage = () => {
  const navigate = useNavigate();
  const [hostName, setHostName] = useState('');
  const [questionTimeLimit, setQuestionTimeLimit] = useState(30);
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateGame = async () => {
    if (!hostName.trim()) {
      toast.error('Por favor, insira seu nome');
      return;
    }

    if (hostName.trim().length < 2) {
      toast.error('Nome deve ter pelo menos 2 caracteres');
      return;
    }

    setIsLoading(true);

    try {
      const response = await GameAPI.createGame({
        hostName: hostName.trim(),
        questionTimeLimit,
      });

      if (response.success && response.data) {
        toast.success('Jogo criado com sucesso!');
        navigate(`/host/${response.data.code}/lobby`, {
          state: { hostName: hostName.trim() }
        });
      } else {
        toast.error(response.message || 'Erro ao criar jogo');
      }
    } catch (error) {
      console.error('Erro ao criar jogo:', error);
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate('/');
  };

  return (
    <PageContainer>
      <Container>
        <MainCard>
          <Header>
            <BackButton onClick={handleGoBack}>
              <ArrowLeft size={20} />
              Voltar
            </BackButton>
          </Header>

          <Title>🚀 Criar Novo Jogo</Title>
          <Subtitle>Configure seu quiz de astronomia</Subtitle>

          <Form>
            <FormGroup>
              <Label>
                <User size={20} />
                Nome do Host
              </Label>
              <Input
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="Digite seu nome"
                maxLength={20}
                disabled={isLoading}
              />
              <HelperText>Este nome será exibido para todos os jogadores</HelperText>
            </FormGroup>

            <FormGroup>
              <Label>
                <Clock size={20} />
                Tempo por Pergunta
              </Label>
              <TimeSelector>
                <TimeOption
                  active={questionTimeLimit === 15}
                  onClick={() => setQuestionTimeLimit(15)}
                  disabled={isLoading}
                >
                  15s
                </TimeOption>
                <TimeOption
                  active={questionTimeLimit === 30}
                  onClick={() => setQuestionTimeLimit(30)}
                  disabled={isLoading}
                >
                  30s
                </TimeOption>
                <TimeOption
                  active={questionTimeLimit === 45}
                  onClick={() => setQuestionTimeLimit(45)}
                  disabled={isLoading}
                >
                  45s
                </TimeOption>
                <TimeOption
                  active={questionTimeLimit === 60}
                  onClick={() => setQuestionTimeLimit(60)}
                  disabled={isLoading}
                >
                  60s
                </TimeOption>
              </TimeSelector>
              <HelperText>Tempo limite para responder cada pergunta</HelperText>
            </FormGroup>

            <GameInfo>
              <InfoItem>
                <strong>15 Perguntas</strong>
                <span>Sobre astronomia com diferentes níveis de dificuldade</span>
              </InfoItem>
              <InfoItem>
                <strong>Pontuação Dinâmica</strong>
                <span>Pontos baseados na velocidade e precisão das respostas</span>
              </InfoItem>
              <InfoItem>
                <strong>Tempo Real</strong>
                <span>Ranking atualizado instantaneamente</span>
              </InfoItem>
            </GameInfo>

            <ActionButton
              size="large"
              onClick={handleCreateGame}
              disabled={isLoading || !hostName.trim()}
            >
              {isLoading ? <LoadingSpinner /> : 'Criar Jogo'}
            </ActionButton>
          </Form>
        </MainCard>
      </Container>
    </PageContainer>
  );
};

const PageContainer = styled.div`
  min-height: 100vh;
  padding: 2rem 0;
`;

const MainCard = styled(Card)`
  max-width: 600px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const BackButton = styled.button`
  background: transparent;
  border: none;
  color: #718096;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  transition: color 0.2s;

  &:hover {
    color: #667eea;
  }
`;

const Form = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const Label = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #4a5568;
  font-size: 1rem;
`;

const HelperText = styled.p`
  font-size: 0.875rem;
  color: #718096;
  margin: 0;
`;

const TimeSelector = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
`;

const TimeOption = styled.button<{ active: boolean }>`
  padding: 1rem;
  border: 2px solid ${props => props.active ? '#667eea' : '#e2e8f0'};
  border-radius: 12px;
  background: ${props => props.active ? '#667eea' : 'white'};
  color: ${props => props.active ? 'white' : '#4a5568'};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #667eea;
    background: ${props => props.active ? '#667eea' : '#f7fafc'};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const GameInfo = styled.div`
  background: #f7fafc;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  strong {
    color: #2d3748;
    font-weight: 600;
  }

  span {
    color: #718096;
    font-size: 0.875rem;
  }
`;

const ActionButton = styled(Button)`
  margin-top: 1rem;
`;

export default CreateGamePage;
