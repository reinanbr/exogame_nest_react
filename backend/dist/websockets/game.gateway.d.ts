import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GameService } from '../game/game.service';
export declare class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly gameService;
    server: Server;
    private logger;
    private clientRooms;
    private roomClients;
    constructor(gameService: GameService);
    afterInit(): void;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleHostJoinGame(client: Socket, data: {
        gameCode: string;
        hostName: string;
    }): Promise<void>;
    handlePlayerJoinGame(client: Socket, data: {
        gameCode: string;
        playerName: string;
    }): Promise<void>;
    handleStartGame(client: Socket, data: {
        gameCode: string;
    }): Promise<void>;
    handleNextQuestion(client: Socket, data: {
        gameCode: string;
    }): Promise<void>;
    handleSubmitAnswer(client: Socket, data: {
        gameCode: string;
        playerId: string;
        questionIndex: number;
        selectedAnswer: string;
        timeToAnswer: number;
    }): Promise<void>;
    handleGetLeaderboard(client: Socket, data: {
        gameCode: string;
    }): Promise<void>;
    handleFinishGame(client: Socket, data: {
        gameCode: string;
    }): Promise<void>;
    private joinRoom;
    private leaveRoom;
}
