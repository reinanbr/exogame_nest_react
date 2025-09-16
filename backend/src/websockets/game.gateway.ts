import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GameService } from '../game/game.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('GameGateway');
  private clientRooms = new Map<string, string>(); // socketId -> roomId
  private roomClients = new Map<string, Set<string>>(); // roomId -> Set<socketId>

  constructor(private readonly gameService: GameService) {}

  afterInit() {
    this.logger.log('WebSocket Gateway inicializado');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Cliente desconectado: ${client.id}`);
    
    const roomId = this.clientRooms.get(client.id);
    if (roomId) {
      this.leaveRoom(client, roomId);
    }
  }

  /**
   * Host entra na sala do jogo
   */
  @SubscribeMessage('host-join-game')
  async handleHostJoinGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameCode: string; hostName: string },
  ) {
    try {
      const game = await this.gameService.findGameByCode(data.gameCode);
      
      if (game.hostName !== data.hostName) {
        client.emit('error', { message: 'Você não é o host deste jogo' });
        return;
      }

      await this.joinRoom(client, data.gameCode);
      
      client.emit('host-joined', {
        success: true,
        game: {
          id: game.id,
          code: game.code,
          status: game.status,
          currentQuestionIndex: game.currentQuestionIndex,
          totalQuestions: game.questions.length,
          players: game.players?.map(p => ({
            id: p.id,
            name: p.name,
            score: p.score,
          })) || [],
        },
      });

      this.logger.log(`Host ${data.hostName} entrou no jogo ${data.gameCode}`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Jogador entra na sala do jogo
   */
  @SubscribeMessage('player-join-game')
  async handlePlayerJoinGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameCode: string; playerName: string },
  ) {
    try {
      const player = await this.gameService.joinGame({
        gameCode: data.gameCode,
        playerName: data.playerName,
      });

      await this.joinRoom(client, data.gameCode);

      client.emit('player-joined', {
        success: true,
        player: {
          id: player.id,
          name: player.name,
          gameId: player.gameId,
        },
      });

      // Notificar outros clientes na sala sobre o novo jogador
      client.to(data.gameCode).emit('player-joined-notification', {
        player: {
          id: player.id,
          name: player.name,
          score: player.score,
        },
      });

      this.logger.log(`Jogador ${data.playerName} entrou no jogo ${data.gameCode}`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Host inicia o jogo
   */
  @SubscribeMessage('start-game')
  async handleStartGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameCode: string },
  ) {
    try {
      const game = await this.gameService.startGame(data.gameCode);
      
      // Notificar todos os clientes na sala
      this.server.to(data.gameCode).emit('game-started', {
        game: {
          id: game.id,
          code: game.code,
          status: game.status,
          currentQuestionIndex: game.currentQuestionIndex,
          questionStartTime: game.questionStartTime,
          currentQuestion: {
            question: game.questions[0].question,
            options: game.questions[0].options,
            // Não enviar a resposta correta
          },
        },
      });

      this.logger.log(`Jogo ${data.gameCode} iniciado`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Host avança para próxima pergunta
   */
  @SubscribeMessage('next-question')
  async handleNextQuestion(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameCode: string },
  ) {
    try {
      const game = await this.gameService.nextQuestion(data.gameCode);
      
      if (game.status === 'finished') {
        // Jogo terminou
        const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
        
        this.server.to(data.gameCode).emit('game-finished', {
          leaderboard: leaderboard.map((player, index) => ({
            position: index + 1,
            id: player.id,
            name: player.name,
            score: player.score,
          })),
        });
      } else {
        // Próxima pergunta
        const currentQuestion = game.questions[game.currentQuestionIndex];
        
        this.server.to(data.gameCode).emit('question-changed', {
          currentQuestionIndex: game.currentQuestionIndex,
          questionStartTime: game.questionStartTime,
          question: {
            question: currentQuestion.question,
            options: currentQuestion.options,
          },
          isLastQuestion: game.currentQuestionIndex >= game.questions.length - 1,
        });
      }

      this.logger.log(`Pergunta ${game.currentQuestionIndex} do jogo ${data.gameCode}`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Jogador submete resposta
   */
  @SubscribeMessage('submit-answer')
  async handleSubmitAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      gameCode: string;
      playerId: string;
      questionIndex: number;
      selectedAnswer: string;
      timeToAnswer: number;
    },
  ) {
    try {
      const answer = await this.gameService.submitAnswer(data);
      
      // Confirmar para o jogador
      client.emit('answer-submitted', {
        success: true,
        answer: {
          id: answer.id,
          isCorrect: answer.isCorrect,
          pointsEarned: answer.pointsEarned,
          timeToAnswer: answer.timeToAnswer,
        },
      });

      // Atualizar placar para todos
      const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
      
      this.server.to(data.gameCode).emit('leaderboard-updated', {
        leaderboard: leaderboard.map((player, index) => ({
          position: index + 1,
          id: player.id,
          name: player.name,
          score: player.score,
        })),
      });

      this.logger.log(`Resposta submetida por jogador ${data.playerId} no jogo ${data.gameCode}`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Obter placar atual
   */
  @SubscribeMessage('get-leaderboard')
  async handleGetLeaderboard(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameCode: string },
  ) {
    try {
      const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
      
      client.emit('leaderboard-data', {
        leaderboard: leaderboard.map((player, index) => ({
          position: index + 1,
          id: player.id,
          name: player.name,
          score: player.score,
        })),
      });
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Host finaliza o jogo
   */
  @SubscribeMessage('finish-game')
  async handleFinishGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameCode: string },
  ) {
    try {
      await this.gameService.finishGame(data.gameCode);
      const leaderboard = await this.gameService.getGameLeaderboard(data.gameCode);
      
      this.server.to(data.gameCode).emit('game-finished', {
        leaderboard: leaderboard.map((player, index) => ({
          position: index + 1,
          id: player.id,
          name: player.name,
          score: player.score,
        })),
      });

      this.logger.log(`Jogo ${data.gameCode} finalizado pelo host`);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  /**
   * Métodos auxiliares para gerenciar salas
   */
  private async joinRoom(client: Socket, roomId: string): Promise<void> {
    await client.join(roomId);
    
    this.clientRooms.set(client.id, roomId);
    
    if (!this.roomClients.has(roomId)) {
      this.roomClients.set(roomId, new Set());
    }
    this.roomClients.get(roomId)!.add(client.id);
  }

  private leaveRoom(client: Socket, roomId: string): void {
    client.leave(roomId);
    
    this.clientRooms.delete(client.id);
    
    const roomClientSet = this.roomClients.get(roomId);
    if (roomClientSet) {
      roomClientSet.delete(client.id);
      if (roomClientSet.size === 0) {
        this.roomClients.delete(roomId);
      }
    }
  }
}
