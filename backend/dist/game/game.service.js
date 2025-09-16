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
exports.GameService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const game_entity_1 = require("./entities/game.entity");
const player_entity_1 = require("./entities/player.entity");
const game_answer_entity_1 = require("./entities/game-answer.entity");
const questions_service_1 = require("../questions/questions.service");
let GameService = class GameService {
    constructor(gameRepository, playerRepository, gameAnswerRepository, questionsService) {
        this.gameRepository = gameRepository;
        this.playerRepository = playerRepository;
        this.gameAnswerRepository = gameAnswerRepository;
        this.questionsService = questionsService;
    }
    generateGameCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
    async createGame(createGameDto) {
        let gameCode = this.generateGameCode();
        while (await this.gameRepository.findOne({ where: { code: gameCode } })) {
            gameCode = this.generateGameCode();
        }
        const questions = this.questionsService.getRandomQuestions(10);
        const game = this.gameRepository.create({
            code: gameCode,
            hostName: createGameDto.hostName,
            questionTimeLimit: createGameDto.questionTimeLimit || 30,
            questions,
            status: game_entity_1.GameStatus.WAITING,
        });
        return await this.gameRepository.save(game);
    }
    async findGameByCode(code) {
        const game = await this.gameRepository.findOne({
            where: { code },
            relations: ['players'],
        });
        if (!game) {
            throw new common_1.NotFoundException('Jogo não encontrado');
        }
        return game;
    }
    async joinGame(joinGameDto) {
        const game = await this.findGameByCode(joinGameDto.gameCode);
        if (game.status !== game_entity_1.GameStatus.WAITING) {
            throw new common_1.BadRequestException('Este jogo já começou ou terminou');
        }
        const existingPlayer = await this.playerRepository.findOne({
            where: {
                name: joinGameDto.playerName,
                gameId: game.id,
            },
        });
        if (existingPlayer) {
            throw new common_1.BadRequestException('Já existe um jogador com este nome neste jogo');
        }
        const player = this.playerRepository.create({
            name: joinGameDto.playerName,
            gameId: game.id,
        });
        return await this.playerRepository.save(player);
    }
    async startGame(gameCode) {
        const game = await this.findGameByCode(gameCode);
        if (game.status !== game_entity_1.GameStatus.WAITING) {
            throw new common_1.BadRequestException('Este jogo já foi iniciado');
        }
        if (game.players.length === 0) {
            throw new common_1.BadRequestException('É necessário pelo menos um jogador para iniciar o jogo');
        }
        game.status = game_entity_1.GameStatus.IN_PROGRESS;
        game.currentQuestionIndex = 0;
        game.questionStartTime = new Date();
        return await this.gameRepository.save(game);
    }
    async nextQuestion(gameCode) {
        const game = await this.findGameByCode(gameCode);
        if (game.status !== game_entity_1.GameStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Este jogo não está em andamento');
        }
        game.currentQuestionIndex += 1;
        if (game.currentQuestionIndex >= game.questions.length) {
            game.status = game_entity_1.GameStatus.FINISHED;
            game.questionStartTime = null;
        }
        else {
            game.questionStartTime = new Date();
        }
        return await this.gameRepository.save(game);
    }
    async submitAnswer(submitAnswerDto) {
        const game = await this.findGameByCode(submitAnswerDto.gameCode);
        if (game.status !== game_entity_1.GameStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Este jogo não está em andamento');
        }
        const player = await this.playerRepository.findOne({
            where: { id: submitAnswerDto.playerId },
        });
        if (!player) {
            throw new common_1.NotFoundException('Jogador não encontrado');
        }
        const existingAnswer = await this.gameAnswerRepository.findOne({
            where: {
                gameId: game.id,
                playerId: player.id,
                questionIndex: submitAnswerDto.questionIndex,
            },
        });
        if (existingAnswer) {
            throw new common_1.BadRequestException('Você já respondeu esta pergunta');
        }
        const question = game.questions[submitAnswerDto.questionIndex];
        const isCorrect = question.correctAnswer === submitAnswerDto.selectedAnswer;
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
        player.score += pointsEarned;
        await this.playerRepository.save(player);
        return gameAnswer;
    }
    async getGameLeaderboard(gameCode) {
        const game = await this.findGameByCode(gameCode);
        return await this.playerRepository.find({
            where: { gameId: game.id },
            order: { score: 'DESC' },
        });
    }
    async finishGame(gameCode) {
        const game = await this.findGameByCode(gameCode);
        game.status = game_entity_1.GameStatus.FINISHED;
        game.questionStartTime = null;
        return await this.gameRepository.save(game);
    }
    async getGameDetails(gameCode) {
        return await this.gameRepository.findOne({
            where: { code: gameCode },
            relations: ['players', 'answers', 'answers.player'],
        });
    }
};
exports.GameService = GameService;
exports.GameService = GameService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(game_entity_1.Game)),
    __param(1, (0, typeorm_1.InjectRepository)(player_entity_1.Player)),
    __param(2, (0, typeorm_1.InjectRepository)(game_answer_entity_1.GameAnswer)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        questions_service_1.QuestionsService])
], GameService);
//# sourceMappingURL=game.service.js.map