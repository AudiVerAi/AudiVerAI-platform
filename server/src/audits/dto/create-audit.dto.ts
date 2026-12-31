import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateAuditDto {
  @IsString()
  @MaxLength(100)
  domain!: string;

  @IsString()
  @MaxLength(191)
  title!: string;

  @IsOptional()
  @IsString()
  objective?: string;

  @IsString()
  scope!: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  criteriaReference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  criteriaVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  auditeeOrganization?: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  providerOrganization?: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  location?: string;
}
