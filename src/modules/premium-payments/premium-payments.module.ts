import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PremiumPayment } from './premium-payment.entity';
import { CalculateNextDueDateService } from './services/calculate-next-due-date.service';

@Module({
  imports: [TypeOrmModule.forFeature([PremiumPayment])],
  providers: [CalculateNextDueDateService],
  exports: [CalculateNextDueDateService],
})
export class PremiumPaymentsModule {}
