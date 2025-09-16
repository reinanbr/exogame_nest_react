import { GameAPI } from './api';
import {
  CreateGameRequest,
  JoinGameRequest,
  SubmitAnswerRequest
} from '../types';

export const gameApi = {
  createGame: (data: CreateGameRequest) => GameAPI.createGame(data),
  getGame: (code: string) => GameAPI.getGame(code),
  joinGame: (data: JoinGameRequest) => GameAPI.joinGame(data),
  startGame: (code: string) => GameAPI.startGame(code),
  nextQuestion: (code: string) => GameAPI.nextQuestion(code),
  submitAnswer: (data: SubmitAnswerRequest) => GameAPI.submitAnswer(data),
  getLeaderboard: (code: string) => GameAPI.getLeaderboard(code),
  finishGame: (code: string) => GameAPI.finishGame(code),
};
