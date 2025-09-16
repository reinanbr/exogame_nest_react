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
exports.GameController = void 0;
const common_1 = require("@nestjs/common");
const game_service_1 = require("./game.service");
const create_game_dto_1 = require("./dto/create-game.dto");
const join_game_dto_1 = require("./dto/join-game.dto");
const submit_answer_dto_1 = require("./dto/submit-answer.dto");
let GameController = class GameController {
    constructor(gameService) {
        this.gameService = gameService;
    }
    async createGame(createGameDto) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: 'Erro ao criar o jogo', error: error.message }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getGame(code) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.NOT_FOUND);
        }
    }
    async joinGame(joinGameDto) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async startGame(code) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async nextQuestion(code) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async submitAnswer(submitAnswerDto) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async getLeaderboard(code) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.NOT_FOUND);
        }
    }
    async finishGame(code) {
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
        }
        catch (error) {
            throw new common_1.HttpException({ success: false, message: error.message }, error.status || common_1.HttpStatus.BAD_REQUEST);
        }
    }
};
exports.GameController = GameController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_game_dto_1.CreateGameDto]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "createGame", null);
__decorate([
    (0, common_1.Get)(':code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "getGame", null);
__decorate([
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [join_game_dto_1.JoinGameDto]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "joinGame", null);
__decorate([
    (0, common_1.Post)(':code/start'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "startGame", null);
__decorate([
    (0, common_1.Post)(':code/next-question'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "nextQuestion", null);
__decorate([
    (0, common_1.Post)('answer'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [submit_answer_dto_1.SubmitAnswerDto]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "submitAnswer", null);
__decorate([
    (0, common_1.Get)(':code/leaderboard'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "getLeaderboard", null);
__decorate([
    (0, common_1.Post)(':code/finish'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GameController.prototype, "finishGame", null);
exports.GameController = GameController = __decorate([
    (0, common_1.Controller)('api/games'),
    __metadata("design:paramtypes", [game_service_1.GameService])
], GameController);
//# sourceMappingURL=game.controller.js.map