export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  explanation: string;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  joinedAt: string;
}

export interface LeaderboardEntry {
  position: number;
  id: string;
  name: string;
  score: number;
}

export interface Game {
  id: string;
  code: string;
  hostName: string;
  status: 'waiting' | 'in_progress' | 'finished';
  currentQuestionIndex: number;
  questionTimeLimit: number;
  questionStartTime?: string;
  players: Player[];
  currentQuestion?: {
    question: string;
    options: string[];
  };
  totalQuestions: number;
}

export interface GameAnswer {
  id: string;
  questionIndex: number;
  selectedAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  timeToAnswer: number;
  answeredAt: string;
}

export interface CreateGameRequest {
  hostName: string;
  questionTimeLimit?: number;
}

export interface JoinGameRequest {
  gameCode: string;
  playerName: string;
}

export interface SubmitAnswerRequest {
  gameCode: string;
  playerId: string;
  questionIndex: number;
  selectedAnswer: string;
  timeToAnswer: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
