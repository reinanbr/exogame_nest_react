import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import toast from 'react-hot-toast';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Container } from '../components/Container';
import { gameApi } from '../services/gameApi';

const JoinGameContainer = styled(Container)`
  max-width: 500px;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 3rem;
  color: #fff;
  margin-bottom: 2rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  color: #fff;
  font-size: 1.1rem;
  font-weight: 600;
  text-align: left;
`;

const BackButton = styled(Button)`
  background: transparent;
  color: #fff;
  border: 2px solid #fff;
  margin-top: 1rem;

  &:hover {
    background: #fff;
    color: #1a1a2e;
  }
`;

const JoinGamePage: React.FC = () => {
  const [gameCode, setGameCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!gameCode.trim() || !playerName.trim()) {
      toast.error('Preencha todos os campos!');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await gameApi.joinGame({
        gameCode: gameCode.toUpperCase(),
        playerName: playerName.trim(),
      });
      
      toast.success('Entrando no jogo!');
      navigate('/player-lobby', { 
        state: { 
          gameCode: gameCode.toUpperCase(), 
          playerName: playerName.trim(),
          playerId: response.playerId 
        } 
      });
    } catch (error: any) {
      console.error('Erro ao entrar no jogo:', error);
      toast.error(error.response?.data?.message || 'Erro ao entrar no jogo!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate('/');
  };

  return (
    <JoinGameContainer>
      <Title>Entrar no Jogo</Title>
      
      <Form onSubmit={handleSubmit}>
        <InputGroup>
          <Label htmlFor="gameCode">Código do Jogo</Label>
          <Input
            id="gameCode"
            type="text"
            placeholder="Digite o código (ex: ABC123)"
            value={gameCode}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGameCode(e.target.value.toUpperCase())}
            maxLength={6}
            disabled={isLoading}
          />
        </InputGroup>
        
        <InputGroup>
          <Label htmlFor="playerName">Seu Nome</Label>
          <Input
            id="playerName"
            type="text"
            placeholder="Digite seu nome"
            value={playerName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlayerName(e.target.value)}
            maxLength={20}
            disabled={isLoading}
          />
        </InputGroup>
        
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Entrando...' : 'Entrar no Jogo'}
        </Button>
      </Form>
      
      <BackButton type="button" onClick={handleGoBack}>
        Voltar
      </BackButton>
    </JoinGameContainer>
  );
};

export default JoinGamePage;
