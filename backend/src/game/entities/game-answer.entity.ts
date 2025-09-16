import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Game } from './game.entity';
import { Player } from './player.entity';

@Entity('game_answers')
export class GameAnswer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  gameId: string;

  @Column()
  playerId: string;

  @Column()
  questionIndex: number;

  @Column()
  selectedAnswer: string;

  @Column()
  isCorrect: boolean;

  @Column()
  timeToAnswer: number; // em segundos

  @Column()
  pointsEarned: number;

  @ManyToOne(() => Game, game => game.answers)
  game: Game;

  @ManyToOne(() => Player, player => player.answers)
  player: Player;

  @CreateDateColumn()
  answeredAt: Date;
}
