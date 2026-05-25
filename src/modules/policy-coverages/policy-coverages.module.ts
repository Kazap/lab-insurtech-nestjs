import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PolicyCoverage } from './policy-coverage.entity';
import { PolicyCoveragesController } from './policy-coverages.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PolicyCoverage])],
  controllers: [PolicyCoveragesController],
})
export class PolicyCoveragesModule {}
