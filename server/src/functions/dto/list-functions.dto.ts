import {
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { FunctionStatus } from '../../generated/prisma/enums.js';

export class ListFunctionsDto {
  @IsOptional()
  @IsString()
  @MaxLength(191)
  search?: string;

  @IsOptional()
  @IsEnum(FunctionStatus)
  status?: FunctionStatus;

  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @IsIn(['all', 'roots', 'children'])
  hierarchy?: 'all' | 'roots' | 'children';
}

