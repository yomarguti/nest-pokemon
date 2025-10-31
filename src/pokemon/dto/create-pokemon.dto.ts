import { Transform } from 'class-transformer';
import { IsInt, IsPositive, IsString, Min, MinLength } from 'class-validator';

export class CreatePokemonDto {
  @Transform(({ value }: { value?: string }) => value?.toLowerCase())
  @IsString()
  @MinLength(1)
  readonly name: string;

  @IsInt()
  @IsPositive()
  @Min(1)
  readonly number: number;
}
