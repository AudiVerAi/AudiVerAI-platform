import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateFunctionDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(191)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  parentFunctionId?: string | null;
}

