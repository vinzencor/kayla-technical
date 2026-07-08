import { IsIn, IsString, Length } from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @Length(3, 50)
  patientId!: string;

  @IsString()
  @Length(3, 120)
  diagnosis!: string;

  @IsString()
  @IsIn(['active', 'discharged', 'under_review'])
  status!: string;
}