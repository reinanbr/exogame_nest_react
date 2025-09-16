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
exports.QuestionsController = void 0;
const common_1 = require("@nestjs/common");
const questions_service_1 = require("./questions.service");
let QuestionsController = class QuestionsController {
    constructor(questionsService) {
        this.questionsService = questionsService;
    }
    getAllQuestions() {
        const questions = this.questionsService.getAllQuestions();
        return {
            success: true,
            data: questions,
            total: questions.length,
        };
    }
    getQuestionsByDifficulty(difficulty) {
        if (!['easy', 'medium', 'hard'].includes(difficulty)) {
            return {
                success: false,
                message: 'Dificuldade deve ser: easy, medium ou hard',
            };
        }
        const questions = this.questionsService.getQuestionsByDifficulty(difficulty);
        return {
            success: true,
            data: questions,
            total: questions.length,
            difficulty,
        };
    }
    getQuestionsByCategory(category) {
        const questions = this.questionsService.getQuestionsByCategory(category);
        return {
            success: true,
            data: questions,
            total: questions.length,
            category,
        };
    }
    getRandomQuestions(count) {
        const questionCount = count ? parseInt(count, 10) : 10;
        const questions = this.questionsService.getRandomQuestions(questionCount);
        return {
            success: true,
            data: questions,
            total: questions.length,
            requested: questionCount,
        };
    }
    getBalancedQuestions(count) {
        const questionCount = count ? parseInt(count, 10) : 10;
        const questions = this.questionsService.getBalancedQuestions(questionCount);
        return {
            success: true,
            data: questions,
            total: questions.length,
            requested: questionCount,
        };
    }
    getQuestionsStats() {
        const stats = this.questionsService.getQuestionsStats();
        return {
            success: true,
            data: stats,
        };
    }
};
exports.QuestionsController = QuestionsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], QuestionsController.prototype, "getAllQuestions", null);
__decorate([
    (0, common_1.Get)('by-difficulty'),
    __param(0, (0, common_1.Query)('difficulty')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QuestionsController.prototype, "getQuestionsByDifficulty", null);
__decorate([
    (0, common_1.Get)('by-category'),
    __param(0, (0, common_1.Query)('category')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QuestionsController.prototype, "getQuestionsByCategory", null);
__decorate([
    (0, common_1.Get)('random'),
    __param(0, (0, common_1.Query)('count')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QuestionsController.prototype, "getRandomQuestions", null);
__decorate([
    (0, common_1.Get)('balanced'),
    __param(0, (0, common_1.Query)('count')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QuestionsController.prototype, "getBalancedQuestions", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], QuestionsController.prototype, "getQuestionsStats", null);
exports.QuestionsController = QuestionsController = __decorate([
    (0, common_1.Controller)('api/questions'),
    __metadata("design:paramtypes", [questions_service_1.QuestionsService])
], QuestionsController);
//# sourceMappingURL=questions.controller.js.map