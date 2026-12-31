import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class ReplaceFunctionRepresentativeAssignmentDto {
  @IsString()
  @MaxLength(30)
  userId!: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  effectiveFrom!: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  effectiveTo?: string;
}
