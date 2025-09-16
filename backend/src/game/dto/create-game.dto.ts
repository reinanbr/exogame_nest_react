import { IsString, IsNotEmpty, IsOptional, IsInt, Min, Max } from 'class-validator';

export class CreateGameDto {
  @IsString()
  @IsNotEmpty()
  hostName: string;

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(120)
  questionTimeLimit?: number = 30;
}
