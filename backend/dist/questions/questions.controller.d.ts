import { QuestionsService } from './questions.service';
export declare class QuestionsController {
    private readonly questionsService;
    constructor(questionsService: QuestionsService);
    getAllQuestions(): {
        success: boolean;
        data: import("./questions.data").Question[];
        total: number;
    };
    getQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): {
        success: boolean;
        message: string;
        data?: undefined;
        total?: undefined;
        difficulty?: undefined;
    } | {
        success: boolean;
        data: import("./questions.data").Question[];
        total: number;
        difficulty: "easy" | "medium" | "hard";
        message?: undefined;
    };
    getQuestionsByCategory(category: string): {
        success: boolean;
        data: import("./questions.data").Question[];
        total: number;
        category: string;
    };
    getRandomQuestions(count?: string): {
        success: boolean;
        data: import("./questions.data").Question[];
        total: number;
        requested: number;
    };
    getBalancedQuestions(count?: string): {
        success: boolean;
        data: import("./questions.data").Question[];
        total: number;
        requested: number;
    };
    getQuestionsStats(): {
        success: boolean;
        data: {
            total: number;
            byDifficulty: {
                easy: number;
                medium: number;
                hard: number;
            };
            byCategory: Record<string, number>;
            categories: string[];
        };
    };
}
