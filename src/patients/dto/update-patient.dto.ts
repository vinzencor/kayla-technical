import { IsIn, IsOptional, IsString, Length } from 'class-validator';

export class UpdatePatientDto {
  @IsOptional()
  @IsString()
  @Length(3, 120)
  diagnosis?: string;

  @IsOptional()
  @IsString()
  @IsIn(['active', 'discharged', 'under_review'])
  status?: string;
}