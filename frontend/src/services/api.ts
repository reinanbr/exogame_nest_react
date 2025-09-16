import axios from 'axios';
import {
  ApiResponse,
  Game,
  Player,
  LeaderboardEntry,
  CreateGameRequest,
  JoinGameRequest,
  SubmitAnswerRequest,
  GameAnswer,
  Question,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export class GameAPI {
  /**
   * Cria um novo jogo
   */
  static async createGame(data: CreateGameRequest): Promise<ApiResponse<Game>> {
    const response = await api.post('/api/games', data);
    return response.data;
  }

  /**
   * Busca um jogo pelo código
   */
  static async getGame(code: string): Promise<ApiResponse<Game>> {
    const response = await api.get(`/api/games/${code}`);
    return response.data;
  }

  /**
   * Permite que um jogador entre em um jogo
   */
  static async joinGame(data: JoinGameRequest): Promise<ApiResponse<{ playerId: string; playerName: string; gameId: string; joinedAt: string }>> {
    const response = await api.post('/api/games/join', data);
    return response.data;
  }

  /**
   * Inicia um jogo
   */
  static async startGame(code: string): Promise<ApiResponse<Game>> {
    const response = await api.post(`/api/games/${code}/start`);
    return response.data;
  }

  /**
   * Avança para a próxima pergunta
   */
  static async nextQuestion(code: string): Promise<ApiResponse<Game>> {
    const response = await api.post(`/api/games/${code}/next-question`);
    return response.data;
  }

  /**
   * Submete uma resposta
   */
  static async submitAnswer(data: SubmitAnswerRequest): Promise<ApiResponse<GameAnswer>> {
    const response = await api.post('/api/games/answer', data);
    return response.data;
  }

  /**
   * Obtém o placar do jogo
   */
  static async getLeaderboard(code: string): Promise<ApiResponse<LeaderboardEntry[]>> {
    const response = await api.get(`/api/games/${code}/leaderboard`);
    return response.data;
  }

  /**
   * Finaliza um jogo
   */
  static async finishGame(code: string): Promise<ApiResponse<Game>> {
    const response = await api.post(`/api/games/${code}/finish`);
    return response.data;
  }
}

export class QuestionsAPI {
  /**
   * Obtém todas as perguntas
   */
  static async getAllQuestions(): Promise<ApiResponse<Question[]>> {
    const response = await api.get('/api/questions');
    return response.data;
  }

  /**
   * Obtém perguntas por dificuldade
   */
  static async getQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Promise<ApiResponse<Question[]>> {
    const response = await api.get('/api/questions/by-difficulty', {
      params: { difficulty }
    });
    return response.data;
  }

  /**
   * Obtém perguntas aleatórias
   */
  static async getRandomQuestions(count: number = 10): Promise<ApiResponse<Question[]>> {
    const response = await api.get('/api/questions/random', {
      params: { count }
    });
    return response.data;
  }

  /**
   * Obtém perguntas balanceadas
   */
  static async getBalancedQuestions(count: number = 10): Promise<ApiResponse<Question[]>> {
    const response = await api.get('/api/questions/balanced', {
      params: { count }
    });
    return response.data;
  }

  /**
   * Obtém estatísticas das perguntas
   */
  static async getQuestionsStats(): Promise<ApiResponse<any>> {
    const response = await api.get('/api/questions/stats');
    return response.data;
  }
}
