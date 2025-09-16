"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameAnswer = void 0;
const typeorm_1 = require("typeorm");
const game_entity_1 = require("./game.entity");
const player_entity_1 = require("./player.entity");
let GameAnswer = class GameAnswer {
};
exports.GameAnswer = GameAnswer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], GameAnswer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], GameAnswer.prototype, "gameId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], GameAnswer.prototype, "playerId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], GameAnswer.prototype, "questionIndex", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], GameAnswer.prototype, "selectedAnswer", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Boolean)
], GameAnswer.prototype, "isCorrect", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], GameAnswer.prototype, "timeToAnswer", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], GameAnswer.prototype, "pointsEarned", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => game_entity_1.Game, game => game.answers),
    __metadata("design:type", game_entity_1.Game)
], GameAnswer.prototype, "game", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => player_entity_1.Player, player => player.answers),
    __metadata("design:type", player_entity_1.Player)
], GameAnswer.prototype, "player", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], GameAnswer.prototype, "answeredAt", void 0);
exports.GameAnswer = GameAnswer = __decorate([
    (0, typeorm_1.Entity)('game_answers')
], GameAnswer);
//# sourceMappingURL=game-answer.entity.js.map