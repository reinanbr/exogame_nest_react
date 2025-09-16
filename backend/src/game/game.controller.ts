import { Controller, Get, Post, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

@Controller('api/games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  /**
   * Cria um novo jogo
   */
  @Post()
  async createGame(@Body() createGameDto: CreateGameDto) {
    try {
      const game = await this.gameService.createGame(createGameDto);
      return {
        success: true,
        data: {
          id: game.id,
          code: game.code,
          hostName: game.hostName,
          status: game.status,
          questionTimeLimit: game.questionTimeLimit,
          createdAt: game.createdAt,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: 'Erro ao criar o jogo', error: error.message },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Busca um jogo pelo código
   */
  @Get(':code')
  async getGame(@Param('code') code: string) {
    try {
      const game = await this.gameService.findGameByCode(code);
      return {
        success: true,
        data: {
          id: game.id,
          code: game.code,
          hostName: game.hostName,
          status: game.status,
          currentQuestionIndex: game.currentQuestionIndex,
          questionTimeLimit: game.questionTimeLimit,
          questionStartTime: game.questionStartTime,
          players: game.players?.map(player => ({
            id: player.id,
            name: player.name,
            score: player.score,
            joinedAt: player.joinedAt,
          })) || [],
          currentQuestion: game.questions?.[game.currentQuestionIndex] || null,
          totalQuestions: game.questions?.length || 0,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Permite que um jogador entre em um jogo
   */
  @Post('join')
  async joinGame(@Body() joinGameDto: JoinGameDto) {
    try {
      const player = await this.gameService.joinGame(joinGameDto);
      return {
        success: true,
        data: {
          playerId: player.id,
          playerName: player.name,
          gameId: player.gameId,
          joinedAt: player.joinedAt,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Inicia um jogo
   */
  @Post(':code/start')
  async startGame(@Param('code') code: string) {
    try {
      const game = await this.gameService.startGame(code);
      return {
        success: true,
        data: {
          id: game.id,
          code: game.code,
          status: game.status,
          currentQuestionIndex: game.currentQuestionIndex,
          questionStartTime: game.questionStartTime,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Avança para a próxima pergunta
   */
  @Post(':code/next-question')
  async nextQuestion(@Param('code') code: string) {
    try {
      const game = await this.gameService.nextQuestion(code);
      return {
        success: true,
        data: {
          id: game.id,
          code: game.code,
          status: game.status,
          currentQuestionIndex: game.currentQuestionIndex,
          questionStartTime: game.questionStartTime,
          currentQuestion: game.questions?.[game.currentQuestionIndex] || null,
          isLastQuestion: game.currentQuestionIndex >= game.questions.length - 1,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Submete uma resposta
   */
  @Post('answer')
  async submitAnswer(@Body() submitAnswerDto: SubmitAnswerDto) {
    try {
      const answer = await this.gameService.submitAnswer(submitAnswerDto);
      return {
        success: true,
        data: {
          id: answer.id,
          questionIndex: answer.questionIndex,
          selectedAnswer: answer.selectedAnswer,
          isCorrect: answer.isCorrect,
          pointsEarned: answer.pointsEarned,
          timeToAnswer: answer.timeToAnswer,
          answeredAt: answer.answeredAt,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Obtém o placar do jogo
   */
  @Get(':code/leaderboard')
  async getLeaderboard(@Param('code') code: string) {
    try {
      const players = await this.gameService.getGameLeaderboard(code);
      return {
        success: true,
        data: players.map((player, index) => ({
          position: index + 1,
          id: player.id,
          name: player.name,
          score: player.score,
          joinedAt: player.joinedAt,
        })),
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Finaliza um jogo
   */
  @Post(':code/finish')
  async finishGame(@Param('code') code: string) {
    try {
      const game = await this.gameService.finishGame(code);
      return {
        success: true,
        data: {
          id: game.id,
          code: game.code,
          status: game.status,
        },
      };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
