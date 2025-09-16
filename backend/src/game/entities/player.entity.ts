import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { Game } from './game.entity';
import { GameAnswer } from './game-answer.entity';

@Entity('players')
export class Player {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ default: 0 })
  score: number;

  @Column()
  gameId: string;

  @ManyToOne(() => Game, game => game.players)
  game: Game;

  @OneToMany(() => GameAnswer, answer => answer.player)
  answers: GameAnswer[];

  @CreateDateColumn()
  joinedAt: Date;
}
