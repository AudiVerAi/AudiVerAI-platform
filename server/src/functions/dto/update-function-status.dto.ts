import { IsEnum } from 'class-validator';
import { FunctionStatus } from '../../generated/prisma/enums.js';

export class UpdateFunctionStatusDto {
  @IsEnum(FunctionStatus)
  status!: FunctionStatus;
}
