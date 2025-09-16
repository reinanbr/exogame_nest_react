import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameModule } from './game/game.module';
import { QuestionsModule } from './questions/questions.module';
import { WebSocketModule } from './websockets/websockets.module';
import { Game } from './game/entities/game.entity';
import { Player } from './game/entities/player.entity';
import { GameAnswer } from './game/entities/game-answer.entity';

@Module({
  imports: [
    // Configuração de variáveis de ambiente
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    
    // Configuração do banco de dados SQLite
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'sqlite',
        database: configService.get('DATABASE_PATH', './data/astroquiz.db'),
        entities: [Game, Player, GameAnswer],
        synchronize: true, // Apenas para desenvolvimento
        logging: false,
      }),
    }),
    
    // Módulos da aplicação
    GameModule,
    QuestionsModule,
    WebSocketModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
