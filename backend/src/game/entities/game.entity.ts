import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Player } from './player.entity';
import { GameAnswer } from './game-answer.entity';

// Enum para status do jogo
export const GameStatus = {
  WAITING: 'waiting',
  IN_PROGRESS: 'in_progress',
  FINISHED: 'finished'
} as const;

@Entity('games')
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({ nullable: true })
  hostName: string;

  @Column({ 
    type: 'text',
    default: 'waiting'
  })
  status: string; // 'waiting' | 'in_progress' | 'finished'

  @Column({ default: 0 })
  currentQuestionIndex: number;

  @Column({ type: 'text', nullable: true })
  private _questions: string; // JSON string

  @Column({ default: 30 })
  questionTimeLimit: number; // segundos

  @Column({ type: 'datetime', nullable: true })
  questionStartTime: Date;

  @OneToMany(() => Player, player => player.game)
  players: Player[];

  @OneToMany(() => GameAnswer, answer => answer.game)
  answers: GameAnswer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Getter e setter para questions
  get questions(): any[] {
    return this._questions ? JSON.parse(this._questions) : [];
  }

  set questions(value: any[]) {
    this._questions = value ? JSON.stringify(value) : null;
  }
}
