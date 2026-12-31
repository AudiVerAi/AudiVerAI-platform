import { IsString, Matches } from 'class-validator';

export class EndFunctionRepresentativeAssignmentDto {
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  effectiveTo!: string;
}
