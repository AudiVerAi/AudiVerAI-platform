import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ParticipantRole } from '../../generated/prisma/enums.js';

export class CreateParticipantDto {
  @IsEnum(ParticipantRole)
  role!: ParticipantRole;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  userId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  contactName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(191)
  contactEmail?: string;
}
