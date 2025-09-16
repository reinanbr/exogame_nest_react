import { Game } from './game.entity';
import { Player } from './player.entity';
export declare class GameAnswer {
    id: string;
    gameId: string;
    playerId: string;
    questionIndex: number;
    selectedAnswer: string;
    isCorrect: boolean;
    timeToAnswer: number;
    pointsEarned: number;
    game: Game;
    player: Player;
    answeredAt: Date;
}
