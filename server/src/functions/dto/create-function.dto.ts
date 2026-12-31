import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateFunctionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(191)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  parentFunctionId?: string;
}

