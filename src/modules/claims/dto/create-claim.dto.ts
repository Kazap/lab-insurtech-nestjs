import {
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  IsDateString,
} from 'class-validator';

export class CreateClaimDto {
  @IsInt()
  @IsNotEmpty()
  policyId: number;

  @IsInt()
  @IsNotEmpty()
  policyCoverageId: number;

  @IsDateString()
  @IsNotEmpty()
  incidentDate: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsInt()
  @Min(1)
  requestedAmountCents: number;
}
