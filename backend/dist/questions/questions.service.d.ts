import { Question } from './questions.data';
export declare class QuestionsService {
    private questions;
    getAllQuestions(): Question[];
    getQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Question[];
    getQuestionsByCategory(category: string): Question[];
    getQuestionById(id: string): Question | undefined;
    getRandomQuestions(count?: number): Question[];
    getBalancedQuestions(count?: number): Question[];
    private getRandomQuestionsByDifficulty;
    validateAnswer(questionId: string, answer: string): boolean;
    getQuestionsStats(): {
        total: number;
        byDifficulty: {
            easy: number;
            medium: number;
            hard: number;
        };
        byCategory: Record<string, number>;
        categories: string[];
    };
}
