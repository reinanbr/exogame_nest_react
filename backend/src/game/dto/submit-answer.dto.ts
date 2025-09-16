import { IsString, IsNotEmpty, IsInt, Min } from 'class-validator';

export class SubmitAnswerDto {
  @IsString()
  @IsNotEmpty()
  gameCode: string;

  @IsString()
  @IsNotEmpty()
  playerId: string;

  @IsInt()
  @Min(0)
  questionIndex: number;

  @IsString()
  @IsNotEmpty()
  selectedAnswer: string;

  @IsInt()
  @Min(0)
  timeToAnswer: number;
}
