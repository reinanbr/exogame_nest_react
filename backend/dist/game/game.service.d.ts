import { Repository } from 'typeorm';
import { Game } from './entities/game.entity';
import { Player } from './entities/player.entity';
import { GameAnswer } from './entities/game-answer.entity';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
import { QuestionsService } from '../questions/questions.service';
export declare class GameService {
    private readonly gameRepository;
    private readonly playerRepository;
    private readonly gameAnswerRepository;
    private readonly questionsService;
    constructor(gameRepository: Repository<Game>, playerRepository: Repository<Player>, gameAnswerRepository: Repository<GameAnswer>, questionsService: QuestionsService);
    private generateGameCode;
    createGame(createGameDto: CreateGameDto): Promise<Game>;
    findGameByCode(code: string): Promise<Game>;
    joinGame(joinGameDto: JoinGameDto): Promise<Player>;
    startGame(gameCode: string): Promise<Game>;
    nextQuestion(gameCode: string): Promise<Game>;
    submitAnswer(submitAnswerDto: SubmitAnswerDto): Promise<GameAnswer>;
    getGameLeaderboard(gameCode: string): Promise<Player[]>;
    finishGame(gameCode: string): Promise<Game>;
    getGameDetails(gameCode: string): Promise<Game>;
}
