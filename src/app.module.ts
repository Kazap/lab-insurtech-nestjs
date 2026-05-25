import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './database/typeorm.config';
import { PolicyholdersModule } from './modules/policyholders/policyholders.module';
import { PoliciesModule } from './modules/policies/policies.module';
import { PolicyCoveragesModule } from './modules/policy-coverages/policy-coverages.module';
import { ClaimsModule } from './modules/claims/claims.module';
import { PremiumPaymentsModule } from './modules/premium-payments/premium-payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot(typeOrmConfig),
    PolicyholdersModule,
    PoliciesModule,
    PolicyCoveragesModule,
    ClaimsModule,
    PremiumPaymentsModule,
  ],
})
export class AppModule {}
