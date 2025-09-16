import { IsString, IsNotEmpty, Length } from 'class-validator';

export class JoinGameDto {
  @IsString()
  @IsNotEmpty()
  @Length(4, 6)
  gameCode: string;

  @IsString()
  @IsNotEmpty()
  @Length(2, 20)
  playerName: string;
}
