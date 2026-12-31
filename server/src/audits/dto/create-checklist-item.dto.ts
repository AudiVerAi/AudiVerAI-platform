import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateChecklistItemDto {
  @IsOptional()
  @IsString()
  @MaxLength(191)
  section?: string;

  @IsString()
  question!: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  criteriaReference?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;
}
