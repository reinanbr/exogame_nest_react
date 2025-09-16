import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game, GameStatus } from './entities/game.entity';
import { Player } from './entities/player.entity';
import { GameAnswer } from './entities/game-answer.entity';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
import { QuestionsService } from '../questions/questions.service';
import { v4 as uuid } from 'uuid';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(Game)
    private readonly gameRepository: Repository<Game>,
    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
    @InjectRepository(GameAnswer)
    private readonly gameAnswerRepository: Repository<GameAnswer>,
    private readonly questionsService: QuestionsService,
  ) {}

  /**
   * Gera um código único para o jogo
   */
  private generateGameCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Cria um novo jogo
   */
  async createGame(createGameDto: CreateGameDto): Promise<Game> {
    let gameCode = this.generateGameCode();
    
    // Garantir que o código seja único
    while (await this.gameRepository.findOne({ where: { code: gameCode } })) {
      gameCode = this.generateGameCode();
    }

    const questions = this.questionsService.getRandomQuestions(10);

    const game = this.gameRepository.create({
      code: gameCode,
      hostName: createGameDto.hostName,
      questionTimeLimit: createGameDto.questionTimeLimit || 30,
      questions,
      status: GameStatus.WAITING,
    });

    return await this.gameRepository.save(game);
  }

  /**
   * Busca um jogo pelo código
   */
  async findGameByCode(code: string): Promise<Game> {
    const game = await this.gameRepository.findOne({
      where: { code },
      relations: ['players'],
    });

    if (!game) {
      throw new NotFoundException('Jogo não encontrado');
    }

    return game;
  }

  /**
   * Permite que um jogador entre em um jogo
   */
  async joinGame(joinGameDto: JoinGameDto): Promise<Player> {
    const game = await this.findGameByCode(joinGameDto.gameCode);

    if (game.status !== GameStatus.WAITING) {
      throw new BadRequestException('Este jogo já começou ou terminou');
    }

    // Verificar se já existe um jogador com este nome no jogo
    const existingPlayer = await this.playerRepository.findOne({
      where: {
        name: joinGameDto.playerName,
        gameId: game.id,
      },
    });

    if (existingPlayer) {
      throw new BadRequestException('Já existe um jogador com este nome neste jogo');
    }

    const player = this.playerRepository.create({
      name: joinGameDto.playerName,
      gameId: game.id,
    });

    return await this.playerRepository.save(player);
  }

  /**
   * Inicia um jogo
   */
  async startGame(gameCode: string): Promise<Game> {
    const game = await this.findGameByCode(gameCode);

    if (game.status !== GameStatus.WAITING) {
      throw new BadRequestException('Este jogo já foi iniciado');
    }

    if (game.players.length === 0) {
      throw new BadRequestException('É necessário pelo menos um jogador para iniciar o jogo');
    }

    game.status = GameStatus.IN_PROGRESS;
    game.currentQuestionIndex = 0;
    game.questionStartTime = new Date();

    return await this.gameRepository.save(game);
  }

  /**
   * Avança para a próxima pergunta
   */
  async nextQuestion(gameCode: string): Promise<Game> {
    const game = await this.findGameByCode(gameCode);

    if (game.status !== GameStatus.IN_PROGRESS) {
      throw new BadRequestException('Este jogo não está em andamento');
    }

    game.currentQuestionIndex += 1;

    if (game.currentQuestionIndex >= game.questions.length) {
      game.status = GameStatus.FINISHED;
      game.questionStartTime = null;
    } else {
      game.questionStartTime = new Date();
    }

    return await this.gameRepository.save(game);
  }

  /**
   * Submete uma resposta de um jogador
   */
  async submitAnswer(submitAnswerDto: SubmitAnswerDto): Promise<GameAnswer> {
    const game = await this.findGameByCode(submitAnswerDto.gameCode);
    
    if (game.status !== GameStatus.IN_PROGRESS) {
      throw new BadRequestException('Este jogo não está em andamento');
    }

    const player = await this.playerRepository.findOne({
      where: { id: submitAnswerDto.playerId },
    });

    if (!player) {
      throw new NotFoundException('Jogador não encontrado');
    }

    // Verificar se já respondeu esta pergunta
    const existingAnswer = await this.gameAnswerRepository.findOne({
      where: {
        gameId: game.id,
        playerId: player.id,
        questionIndex: submitAnswerDto.questionIndex,
      },
    });

    if (existingAnswer) {
      throw new BadRequestException('Você já respondeu esta pergunta');
    }

    const question = game.questions[submitAnswerDto.questionIndex];
    const isCorrect = question.correctAnswer === submitAnswerDto.selectedAnswer;

    // Calcular pontos baseado na velocidade e correção
    let pointsEarned = 0;
    if (isCorrect) {
      const maxPoints = 1000;
      const timeBonus = Math.max(0, game.questionTimeLimit - submitAnswerDto.timeToAnswer);
      pointsEarned = Math.round(maxPoints * (0.5 + 0.5 * (timeBonus / game.questionTimeLimit)));
    }

    const gameAnswer = this.gameAnswerRepository.create({
      gameId: game.id,
      playerId: player.id,
      questionIndex: submitAnswerDto.questionIndex,
      selectedAnswer: submitAnswerDto.selectedAnswer,
      isCorrect,
      timeToAnswer: submitAnswerDto.timeToAnswer,
      pointsEarned,
    });

    await this.gameAnswerRepository.save(gameAnswer);

    // Atualizar pontuação do jogador
    player.score += pointsEarned;
    await this.playerRepository.save(player);

    return gameAnswer;
  }

  /**
   * Obtém o placar do jogo
   */
  async getGameLeaderboard(gameCode: string): Promise<Player[]> {
    const game = await this.findGameByCode(gameCode);
    
    return await this.playerRepository.find({
      where: { gameId: game.id },
      order: { score: 'DESC' },
    });
  }

  /**
   * Finaliza um jogo
   */
  async finishGame(gameCode: string): Promise<Game> {
    const game = await this.findGameByCode(gameCode);
    
    game.status = GameStatus.FINISHED;
    game.questionStartTime = null;
    
    return await this.gameRepository.save(game);
  }

  /**
   * Obtém detalhes completos de um jogo
   */
  async getGameDetails(gameCode: string): Promise<Game> {
    return await this.gameRepository.findOne({
      where: { code: gameCode },
      relations: ['players', 'answers', 'answers.player'],
    });
  }
}
