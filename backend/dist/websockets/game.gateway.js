"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const game_service_1 = require("../game/game.service");
const common_1 = require("@nestjs/common");
let GameGateway = class GameGateway {
    constructor(gameService) {
        this.gameService = gameService;
        this.logger = new common_1.Logger('GameGateway');
        this.clientRooms = new Map();
        this.roomClients = new Map();
    }
    afterInit() {
        this.logger.log('WebSocket Gateway inicializado');
    }
    handleConnection(client) {
        this.logger.log(`Cliente conectado: ${client.id}`);
    }
    handleDisconnect(client) {
        this.logger.log(`Cliente desconectado: ${client.id}`);
        const roomId = this.clientRooms.get(client.id);
        if (roomId) {
            this.leaveRoom(client, roomId);
        }
    }
    async handleHostJoinGame(client, data) {
        try {
            const game = await this.gameService.findGameByCode(data.gameCode);
            if (game.hostName !== data.hostName) {
                client.emit('error', { message: 'Você não é o host deste jogo' });
                return;
            }
            await this.joinRoom(client, data.gameCode);
            client.emit('host-joined', {
                success: true,
                game: {
                    id: game.id,
                    code: game.code,
                    status: game.status,
                    currentQuestionIndex: game.currentQuestionIndex,
                    totalQuestions: game.questions.length,
                    players: game.players?.map(p => ({
                        id: p.id,
                        name: p.name,
                        score: p.score,
                    })) || [],
                },
            });
            this.logger.log(`Host ${data.hostName} entrou no jogo ${data.gameCode}`);
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async handlePlayerJoinGame(client, data) {
        try {
            const player = await this.gameService.joinGame({
                gameCode: data.gameCode,
                playerName: data.playerName,
            });
            await this.joinRoom(client, data.gameCode);
            client.emit('player-joined', {
                success: true,
                player: {
                    id: player.id,
                    name: player.name,
                    gameId: player.gameId,
                },
            });
            client.to(data.gameCode).emit('player-joined-notification', {
                player: {
                    id: player.id,
                    name: player.name,
                    score: player.score,
                },
            });
            this.logger.log(`Jogador ${data.playerName} entrou no jogo ${data.gameCode}`);
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async handleStartGame(client, data) {
        try {
            const game = await this.gameService.startGame(data.gameCode);
            this.server.to(data.gameCode).emit('game-started', {
                game: {
                    id: game.id,
                    code: game.code,
                    status: game.status,
                    currentQuestionIndex: game.currentQuestionIndex,
                    questionStartTime: game.questionStartTime,
                    currentQuestion: {
                        question: game.questions[0].question,
                        options: game.questions[0].options,
                    },
                },
            });
            this.logger.log(`Jogo ${data.gameCode} iniciado`);
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async handleNextQuestion(client, data) {
        try {
            const game = await this.gameService.nextQuestion(data.gameCode);
            if (game.status === 'finished') {
                const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
                this.server.to(data.gameCode).emit('game-finished', {
                    leaderboard: leaderboard.map((player, index) => ({
                        position: index + 1,
                        id: player.id,
                        name: player.name,
                        score: player.score,
                    })),
                });
            }
            else {
                const currentQuestion = game.questions[game.currentQuestionIndex];
                this.server.to(data.gameCode).emit('question-changed', {
                    currentQuestionIndex: game.currentQuestionIndex,
                    questionStartTime: game.questionStartTime,
                    question: {
                        question: currentQuestion.question,
                        options: currentQuestion.options,
                    },
                    isLastQuestion: game.currentQuestionIndex >= game.questions.length - 1,
                });
            }
            this.logger.log(`Pergunta ${game.currentQuestionIndex} do jogo ${data.gameCode}`);
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async handleSubmitAnswer(client, data) {
        try {
            const answer = await this.gameService.submitAnswer(data);
            client.emit('answer-submitted', {
                success: true,
                answer: {
                    id: answer.id,
                    isCorrect: answer.isCorrect,
                    pointsEarned: answer.pointsEarned,
                    timeToAnswer: answer.timeToAnswer,
                },
            });
            const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
            this.server.to(data.gameCode).emit('leaderboard-updated', {
                leaderboard: leaderboard.map((player, index) => ({
                    position: index + 1,
                    id: player.id,
                    name: player.name,
                    score: player.score,
                })),
            });
            this.logger.log(`Resposta submetida por jogador ${data.playerId} no jogo ${data.gameCode}`);
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async handleGetLeaderboard(client, data) {
        try {
            const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
            client.emit('leaderboard-data', {
                leaderboard: leaderboard.map((player, index) => ({
                    position: index + 1,
                    id: player.id,
                    name: player.name,
                    score: player.score,
                })),
            });
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async handleFinishGame(client, data) {
        try {
            await this.gameService.finishGame(data.gameCode);
            const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
            this.server.to(data.gameCode).emit('game-finished', {
                leaderboard: leaderboard.map((player, index) => ({
                    position: index + 1,
                    id: player.id,
                    name: player.name,
                    score: player.score,
                })),
            });
            this.logger.log(`Jogo ${data.gameCode} finalizado pelo host`);
        }
        catch (error) {
            client.emit('error', { message: error.message });
        }
    }
    async joinRoom(client, roomId) {
        await client.join(roomId);
        this.clientRooms.set(client.id, roomId);
        if (!this.roomClients.has(roomId)) {
            this.roomClients.set(roomId, new Set());
        }
        this.roomClients.get(roomId).add(client.id);
    }
    leaveRoom(client, roomId) {
        client.leave(roomId);
        this.clientRooms.delete(client.id);
        const roomClientSet = this.roomClients.get(roomId);
        if (roomClientSet) {
            roomClientSet.delete(client.id);
            if (roomClientSet.size === 0) {
                this.roomClients.delete(roomId);
            }
        }
    }
};
exports.GameGateway = GameGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], GameGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('host-join-game'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handleHostJoinGame", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('player-join-game'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handlePlayerJoinGame", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('start-game'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handleStartGame", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('next-question'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handleNextQuestion", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('submit-answer'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handleSubmitAnswer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('get-leaderboard'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handleGetLeaderboard", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('finish-game'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], GameGateway.prototype, "handleFinishGame", null);
exports.GameGateway = GameGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: ['http://localhost:3000', 'http://localhost:5173'],
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [game_service_1.GameService])
], GameGateway);
//# sourceMappingURL=game.gateway.js.map