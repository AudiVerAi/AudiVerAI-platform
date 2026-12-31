import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ChecklistResponseStatus } from '../../generated/prisma/enums.js';

export class UpsertChecklistResponseDto {
  @IsEnum(ChecklistResponseStatus)
  status!: ChecklistResponseStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
