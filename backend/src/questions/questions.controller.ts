import { Controller, Get, Query } from '@nestjs/common';
import { QuestionsService } from './questions.service';

@Controller('api/questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  /**
   * Obtém todas as perguntas
   */
  @Get()
  getAllQuestions() {
    const questions = this.questionsService.getAllQuestions();
    return {
      success: true,
      data: questions,
      total: questions.length,
    };
  }

  /**
   * Obtém perguntas por dificuldade
   */
  @Get('by-difficulty')
  getQuestionsByDifficulty(@Query('difficulty') difficulty: 'easy' | 'medium' | 'hard') {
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

  /**
   * Obtém perguntas por categoria
   */
  @Get('by-category')
  getQuestionsByCategory(@Query('category') category: string) {
    const questions = this.questionsService.getQuestionsByCategory(category);
    return {
      success: true,
      data: questions,
      total: questions.length,
      category,
    };
  }

  /**
   * Obtém um conjunto aleatório de perguntas
   */
  @Get('random')
  getRandomQuestions(@Query('count') count?: string) {
    const questionCount = count ? parseInt(count, 10) : 10;
    const questions = this.questionsService.getRandomQuestions(questionCount);
    return {
      success: true,
      data: questions,
      total: questions.length,
      requested: questionCount,
    };
  }

  /**
   * Obtém perguntas balanceadas por dificuldade
   */
  @Get('balanced')
  getBalancedQuestions(@Query('count') count?: string) {
    const questionCount = count ? parseInt(count, 10) : 10;
    const questions = this.questionsService.getBalancedQuestions(questionCount);
    return {
      success: true,
      data: questions,
      total: questions.length,
      requested: questionCount,
    };
  }

  /**
   * Obtém estatísticas das perguntas
   */
  @Get('stats')
  getQuestionsStats() {
    const stats = this.questionsService.getQuestionsStats();
    return {
      success: true,
      data: stats,
    };
  }
}
