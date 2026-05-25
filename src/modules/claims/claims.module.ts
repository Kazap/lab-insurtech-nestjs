import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Claim } from './claim.entity';
import { Policy } from '../policies/policy.entity';
import { PolicyCoverage } from '../policy-coverages/policy-coverage.entity';
import { ClaimsController } from './claims.controller';
import { EvaluateEligibilityService } from './services/evaluate-eligibility.service';

@Module({
  imports: [TypeOrmModule.forFeature([Claim, Policy, PolicyCoverage])],
  controllers: [ClaimsController],
  providers: [EvaluateEligibilityService],
  exports: [EvaluateEligibilityService],
})
export class ClaimsModule {}
