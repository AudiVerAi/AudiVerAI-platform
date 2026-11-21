import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateInvitationDto {
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['Auditor', 'Reviewer'], {
    message: 'Invitations are currently limited to Auditor or Reviewer roles',
  })
  roleName!: string;
}