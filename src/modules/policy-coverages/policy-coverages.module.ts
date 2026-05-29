import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PolicyCoverage } from './policy-coverage.entity';
import { PolicyCoveragesController } from './policy-coverages.controller';
import { Policy } from '../policies/policy.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PolicyCoverage, Policy])],
  controllers: [PolicyCoveragesController],
})
export class PolicyCoveragesModule {}
