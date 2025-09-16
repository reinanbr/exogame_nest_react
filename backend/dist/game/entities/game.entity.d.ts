import { Player } from './player.entity';
import { GameAnswer } from './game-answer.entity';
export declare const GameStatus: {
    readonly WAITING: "waiting";
    readonly IN_PROGRESS: "in_progress";
    readonly FINISHED: "finished";
};
export declare class Game {
    id: string;
    code: string;
    hostName: string;
    status: string;
    currentQuestionIndex: number;
    private _questions;
    questionTimeLimit: number;
    questionStartTime: Date;
    players: Player[];
    answers: GameAnswer[];
    createdAt: Date;
    updatedAt: Date;
    get questions(): any[];
    set questions(value: any[]);
}
