import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Game, Player, LeaderboardEntry } from '../types';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface UseSocketProps {
  gameCode?: string;
}

interface SocketEvents {
  // Host events
  onHostJoined?: (data: { success: boolean; game: Game }) => void;
  onGameStarted?: (data: { game: Game }) => void;
  onQuestionChanged?: (data: {
    currentQuestionIndex: number;
    questionStartTime: string;
    question: { question: string; options: string[] };
    isLastQuestion: boolean;
  }) => void;
  onGameFinished?: (data: { leaderboard: LeaderboardEntry[] }) => void;

  // Player events
  onPlayerJoined?: (data: { success: boolean; player: Player }) => void;
  onPlayerJoinedNotification?: (data: { player: Player }) => void;
  onAnswerSubmitted?: (data: {
    success: boolean;
    answer: {
      id: string;
      isCorrect: boolean;
      pointsEarned: number;
      timeToAnswer: number;
    };
  }) => void;

  // Common events
  onLeaderboardUpdated?: (data: { leaderboard: LeaderboardEntry[] }) => void;
  onLeaderboardData?: (data: { leaderboard: LeaderboardEntry[] }) => void;
  onError?: (data: { message: string }) => void;
}

export const useSocket = ({ gameCode }: UseSocketProps = {}) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Criar conexão WebSocket
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    const socket = socketRef.current;

    // Eventos de conexão
    socket.on('connect', () => {
      console.log('Conectado ao WebSocket');
      setIsConnected(true);
      setError(null);
    });

    socket.on('disconnect', () => {
      console.log('Desconectado do WebSocket');
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('Erro de conexão:', err);
      setError('Erro ao conectar com o servidor');
      setIsConnected(false);
    });

    // Cleanup na desmontagem
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  // Função para registrar eventos
  const on = (events: SocketEvents) => {
    if (!socketRef.current) return;

    const socket = socketRef.current;

    // Registrar todos os eventos
    Object.entries(events).forEach(([eventName, handler]) => {
      if (handler) {
        const socketEventName = eventName.replace(/^on/, '').replace(/([A-Z])/g, '-$1').toLowerCase();
        socket.on(socketEventName, handler);
      }
    });

    // Retornar função de cleanup
    return () => {
      Object.entries(events).forEach(([eventName, handler]) => {
        if (handler) {
          const socketEventName = eventName.replace(/^on/, '').replace(/([A-Z])/g, '-$1').toLowerCase();
          socket.off(socketEventName, handler);
        }
      });
    };
  };

  // Função para emitir eventos
  const emit = (eventName: string, data?: any) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(eventName, data);
    }
  };

  // Métodos específicos do jogo
  const hostJoinGame = (hostName: string) => {
    if (gameCode) {
      emit('host-join-game', { gameCode, hostName });
    }
  };

  const playerJoinGame = (playerName: string) => {
    if (gameCode) {
      emit('player-join-game', { gameCode, playerName });
    }
  };

  const startGame = () => {
    if (gameCode) {
      emit('start-game', { gameCode });
    }
  };

  const nextQuestion = () => {
    if (gameCode) {
      emit('next-question', { gameCode });
    }
  };

  const submitAnswer = (playerId: string, questionIndex: number, selectedAnswer: string, timeToAnswer: number) => {
    if (gameCode) {
      emit('submit-answer', {
        gameCode,
        playerId,
        questionIndex,
        selectedAnswer,
        timeToAnswer,
      });
    }
  };

  const getLeaderboard = () => {
    if (gameCode) {
      emit('get-leaderboard', { gameCode });
    }
  };

  const finishGame = () => {
    if (gameCode) {
      emit('finish-game', { gameCode });
    }
  };

  return {
    socket: socketRef.current,
    isConnected,
    error,
    on,
    emit,
    // Métodos específicos
    hostJoinGame,
    playerJoinGame,
    startGame,
    nextQuestion,
    submitAnswer,
    getLeaderboard,
    finishGame,
  };
};
