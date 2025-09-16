import { Injectable } from '@nestjs/common';
import { Question, ASTRONOMY_QUESTIONS } from './questions.data';

@Injectable()
export class QuestionsService {
  private questions: Question[] = ASTRONOMY_QUESTIONS;

  /**
   * Obtém todas as perguntas
   */
  getAllQuestions(): Question[] {
    return this.questions;
  }

  /**
   * Obtém perguntas por dificuldade
   */
  getQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Question[] {
    return this.questions.filter(q => q.difficulty === difficulty);
  }

  /**
   * Obtém perguntas por categoria
   */
  getQuestionsByCategory(category: string): Question[] {
    return this.questions.filter(q => q.category.toLowerCase() === category.toLowerCase());
  }

  /**
   * Obtém uma pergunta específica por ID
   */
  getQuestionById(id: string): Question | undefined {
    return this.questions.find(q => q.id === id);
  }

  /**
   * Obtém um conjunto aleatório de perguntas
   */
  getRandomQuestions(count: number = 10): Question[] {
    // Criar uma cópia do array para não modificar o original
    const shuffled = [...this.questions];
    
    // Algoritmo de Fisher-Yates para embaralhar
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  /**
   * Obtém perguntas balanceadas por dificuldade
   */
  getBalancedQuestions(count: number = 10): Question[] {
    const easyCount = Math.ceil(count * 0.4); // 40% fáceis
    const mediumCount = Math.ceil(count * 0.4); // 40% médias
    const hardCount = count - easyCount - mediumCount; // 20% difíceis

    const easyQuestions = this.getRandomQuestionsByDifficulty('easy', easyCount);
    const mediumQuestions = this.getRandomQuestionsByDifficulty('medium', mediumCount);
    const hardQuestions = this.getRandomQuestionsByDifficulty('hard', hardCount);

    const balancedQuestions = [...easyQuestions, ...mediumQuestions, ...hardQuestions];
    
    // Embaralhar a ordem final
    for (let i = balancedQuestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [balancedQuestions[i], balancedQuestions[j]] = [balancedQuestions[j], balancedQuestions[i]];
    }
    
    return balancedQuestions;
  }

  /**
   * Obtém perguntas aleatórias de uma dificuldade específica
   */
  private getRandomQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard', count: number): Question[] {
    const questions = this.getQuestionsByDifficulty(difficulty);
    const shuffled = [...questions];
    
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  /**
   * Valida se uma resposta está correta
   */
  validateAnswer(questionId: string, answer: string): boolean {
    const question = this.getQuestionById(questionId);
    return question ? question.correctAnswer === answer : false;
  }

  /**
   * Obtém estatísticas das perguntas
   */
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
    }, {} as Record<string, number>);

    return {
      total,
      byDifficulty,
      byCategory,
      categories,
    };
  }
}
