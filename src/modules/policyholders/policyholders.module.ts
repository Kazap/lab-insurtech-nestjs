import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Policyholder } from './policyholder.entity';
import { Policy } from '../policies/policy.entity';
import { PolicyholdersController } from './policyholders.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Policyholder, Policy])],
  controllers: [PolicyholdersController],
})
export class PolicyholdersModule {}
