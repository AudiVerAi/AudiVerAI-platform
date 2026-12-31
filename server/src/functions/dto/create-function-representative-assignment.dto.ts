import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class CreateFunctionRepresentativeAssignmentDto {
  @IsString()
  @MaxLength(30)
  userId!: string;

  @IsIn(['PRIMARY', 'BACKUP'])
  assignmentType!: 'PRIMARY' | 'BACKUP';

  @IsString()
  @Matches(DATE_ONLY)
  effectiveFrom!: string;

  @IsOptional()
  @IsString()
  @Matches(DATE_ONLY)
  effectiveTo?: string;
}
