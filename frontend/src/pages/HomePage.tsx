import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Users, Trophy, Zap } from 'lucide-react';
import {
  Container,
  Card,
  Title,
  Text,
  Button,
  FlexContainer,
  Grid,
} from '../styles/GlobalStyles';
import styled from 'styled-components';

const HomePage = () => {
  return (
    <HomeContainer>
      <Container>
        <MainCard>
          <Title>🚀 AstroQuiz</Title>
          <Text>
            Explore o universo através de um quiz interativo sobre astronomia!
            Desafie seus amigos e descubra os mistérios do cosmos.
          </Text>

          <ActionsContainer>
            <Link to="/create">
              <Button size="large">
                <Users size={20} />
                Criar Jogo
              </Button>
            </Link>
            
            <Link to="/join">
              <Button size="large" variant="secondary">
                <Zap size={20} />
                Entrar no Jogo
              </Button>
            </Link>
          </ActionsContainer>
        </MainCard>

        <FeaturesGrid columns={3} gap="2rem">
          <FeatureCard>
            <FeatureIcon>
              <Star size={40} />
            </FeatureIcon>
            <h3>30+ Perguntas</h3>
            <p>Perguntas cuidadosamente selecionadas sobre astronomia, desde conceitos básicos até tópicos avançados.</p>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>
              <Users size={40} />
            </FeatureIcon>
            <h3>Multiplayer</h3>
            <p>Jogue com seus amigos em tempo real. Até 20 jogadores podem participar simultaneamente.</p>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>
              <Trophy size={40} />
            </FeatureIcon>
            <h3>Sistema de Pontuação</h3>
            <p>Ganhe pontos baseados na velocidade e precisão das suas respostas. Quem será o campeão?</p>
          </FeatureCard>
        </FeaturesGrid>

        <AboutSection>
          <Card>
            <h2>Como Funciona?</h2>
            <StepsList>
              <StepItem>
                <StepNumber>1</StepNumber>
                <StepContent>
                  <h4>Crie ou Entre</h4>
                  <p>O host cria um jogo e recebe um código. Os jogadores usam este código para entrar.</p>
                </StepContent>
              </StepItem>

              <StepItem>
                <StepNumber>2</StepNumber>
                <StepContent>
                  <h4>Aguarde o Início</h4>
                  <p>Todos os participantes aguardam na sala de espera até que o host inicie o jogo.</p>
                </StepContent>
              </StepItem>

              <StepItem>
                <StepNumber>3</StepNumber>
                <StepContent>
                  <h4>Responda às Perguntas</h4>
                  <p>Cada pergunta tem um tempo limite. Seja rápido e preciso para ganhar mais pontos!</p>
                </StepContent>
              </StepItem>

              <StepItem>
                <StepNumber>4</StepNumber>
                <StepContent>
                  <h4>Veja o Ranking</h4>
                  <p>Acompanhe sua posição no ranking e descubra quem é o expert em astronomia!</p>
                </StepContent>
              </StepItem>
            </StepsList>
          </Card>
        </AboutSection>
      </Container>
    </HomeContainer>
  );
};

const HomeContainer = styled.div`
  min-height: 100vh;
  padding: 2rem 0;
`;

const MainCard = styled(Card)`
  text-align: center;
  margin-bottom: 3rem;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
`;

const ActionsContainer = styled(FlexContainer)`
  justify-content: center;
  gap: 1rem;
  margin-top: 2rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    
    a {
      width: 100%;
      max-width: 300px;
    }
    
    button {
      width: 100%;
    }
  }
`;

const FeaturesGrid = styled(Grid)`
  margin-bottom: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FeatureCard = styled(Card)`
  text-align: center;
  
  h3 {
    color: #4a5568;
    margin: 1rem 0;
    font-size: 1.25rem;
    font-weight: 600;
  }
  
  p {
    color: #718096;
    line-height: 1.5;
  }
`;

const FeatureIcon = styled.div`
  color: #667eea;
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
`;

const AboutSection = styled.section`
  h2 {
    font-size: 2rem;
    font-weight: 700;
    color: #2d3748;
    text-align: center;
    margin-bottom: 2rem;
  }
`;

const StepsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const StepItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
`;

const StepNumber = styled.div`
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.25rem;
  flex-shrink: 0;
`;

const StepContent = styled.div`
  flex: 1;
  
  h4 {
    font-size: 1.25rem;
    font-weight: 600;
    color: #2d3748;
    margin-bottom: 0.5rem;
  }
  
  p {
    color: #718096;
    line-height: 1.5;
  }
`;

export default HomePage;
