import {
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProgrammeCoverageDto {
  @IsOptional()
  @IsString()
  @MaxLength(191)
  process?: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  function?: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  site?: string;

  @IsOptional()
  @IsString()
  riskContext?: string;

  @IsOptional()
  @IsString()
  coverageRationale?: string;
}

export class CreateProgrammeDto {
  @IsString()
  @MaxLength(191)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  objectives?: string;

  @IsDateString()
  periodStart!: string;

  @IsDateString()
  periodEnd!: string;

  @IsOptional()
  @IsString()
  managerUserId?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProgrammeCoverageDto)
  coverage?: CreateProgrammeCoverageDto[];
}
