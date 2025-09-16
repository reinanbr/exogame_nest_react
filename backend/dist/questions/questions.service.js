"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuestionsService = void 0;
const common_1 = require("@nestjs/common");
const questions_data_1 = require("./questions.data");
let QuestionsService = class QuestionsService {
    constructor() {
        this.questions = questions_data_1.ASTRONOMY_QUESTIONS;
    }
    getAllQuestions() {
        return this.questions;
    }
    getQuestionsByDifficulty(difficulty) {
        return this.questions.filter(q => q.difficulty === difficulty);
    }
    getQuestionsByCategory(category) {
        return this.questions.filter(q => q.category.toLowerCase() === category.toLowerCase());
    }
    getQuestionById(id) {
        return this.questions.find(q => q.id === id);
    }
    getRandomQuestions(count = 10) {
        const shuffled = [...this.questions];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled.slice(0, Math.min(count, shuffled.length));
    }
    getBalancedQuestions(count = 10) {
        const easyCount = Math.ceil(count * 0.4);
        const mediumCount = Math.ceil(count * 0.4);
        const hardCount = count - easyCount - mediumCount;
        const easyQuestions = this.getRandomQuestionsByDifficulty('easy', easyCount);
        const mediumQuestions = this.getRandomQuestionsByDifficulty('medium', mediumCount);
        const hardQuestions = this.getRandomQuestionsByDifficulty('hard', hardCount);
        const balancedQuestions = [...easyQuestions, ...mediumQuestions, ...hardQuestions];
        for (let i = balancedQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [balancedQuestions[i], balancedQuestions[j]] = [balancedQuestions[j], balancedQuestions[i]];
        }
        return balancedQuestions;
    }
    getRandomQuestionsByDifficulty(difficulty, count) {
        const questions = this.getQuestionsByDifficulty(difficulty);
        const shuffled = [...questions];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled.slice(0, Math.min(count, shuffled.length));
    }
    validateAnswer(questionId, answer) {
        const question = this.getQuestionById(questionId);
        return question ? question.correctAnswer === answer : false;
    }
    getQuestionsStats() {
        const total = this.questions.length;
        const byDifficulty = {
            easy: this.getQuestionsByDifficulty('easy').length,
            medium: this.getQuestionsByDifficulty('medium').length,
            hard: this.getQuestionsByDifficulty('hard').length,
        };
        const categories = [...new Set(this.questions.map(q => q.category))];
        const byCategory = categories.reduce((acc, category) => {
            acc[category] = this.getQuestionsByCategory(category).length;
            return acc;
        }, {});
        return {
            total,
            byDifficulty,
            byCategory,
            categories,
        };
    }
};
exports.QuestionsService = QuestionsService;
exports.QuestionsService = QuestionsService = __decorate([
    (0, common_1.Injectable)()
], QuestionsService);
//# sourceMappingURL=questions.service.js.map