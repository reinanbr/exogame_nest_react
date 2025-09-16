import { Game } from './game.entity';
import { GameAnswer } from './game-answer.entity';
export declare class Player {
    id: string;
    name: string;
    score: number;
    gameId: string;
    game: Game;
    answers: GameAnswer[];
    joinedAt: Date;
}
