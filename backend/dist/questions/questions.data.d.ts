export interface Question {
    id: string;
    question: string;
    options: string[];
    correctAnswer: string;
    difficulty: 'easy' | 'medium' | 'hard';
    category: string;
    explanation: string;
}
export declare const ASTRONOMY_QUESTIONS: Question[];
