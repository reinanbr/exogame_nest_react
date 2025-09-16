import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
export declare class GameController {
    private readonly gameService;
    constructor(gameService: GameService);
    createGame(createGameDto: CreateGameDto): Promise<{
        success: boolean;
        data: {
            id: string;
            code: string;
            hostName: string;
            status: string;
            questionTimeLimit: number;
            createdAt: Date;
        };
    }>;
    getGame(code: string): Promise<{
        success: boolean;
        data: {
            id: string;
            code: string;
            hostName: string;
            status: string;
            currentQuestionIndex: number;
            questionTimeLimit: number;
            questionStartTime: Date;
            players: {
                id: string;
                name: string;
                score: number;
                joinedAt: Date;
            }[];
            currentQuestion: any;
            totalQuestions: number;
        };
    }>;
    joinGame(joinGameDto: JoinGameDto): Promise<{
        success: boolean;
        data: {
            playerId: string;
            playerName: string;
            gameId: string;
            joinedAt: Date;
        };
    }>;
    startGame(code: string): Promise<{
        success: boolean;
        data: {
            id: string;
            code: string;
            status: string;
            currentQuestionIndex: number;
            questionStartTime: Date;
        };
    }>;
    nextQuestion(code: string): Promise<{
        success: boolean;
        data: {
            id: string;
            code: string;
            status: string;
            currentQuestionIndex: number;
            questionStartTime: Date;
            currentQuestion: any;
            isLastQuestion: boolean;
        };
    }>;
    submitAnswer(submitAnswerDto: SubmitAnswerDto): Promise<{
        success: boolean;
        data: {
            id: string;
            questionIndex: number;
            selectedAnswer: string;
            isCorrect: boolean;
            pointsEarned: number;
            timeToAnswer: number;
            answeredAt: Date;
        };
    }>;
    getLeaderboard(code: string): Promise<{
        success: boolean;
        data: {
            position: number;
            id: string;
            name: string;
            score: number;
            joinedAt: Date;
        }[];
    }>;
    finishGame(code: string): Promise<{
        success: boolean;
        data: {
            id: string;
            code: string;
            status: string;
        };
    }>;
}
