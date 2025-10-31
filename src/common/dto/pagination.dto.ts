import { IsNumber, IsOptional, IsPositive, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @IsPositive()
  @Min(1)
  @IsNumber()
  readonly limit: number;

  @IsOptional()
  @IsPositive()
  @IsNumber()
  readonly offset: number;
}
