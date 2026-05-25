import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy } from '../../policies/policy.entity';
import { PremiumPayment } from '../premium-payment.entity';
import { Result } from 'src/common/result/result';

/**
 * Calcula próxima data de vencimento de prêmio para uma apólice.
 * Regra: dia 5 do mês seguinte ao último pagamento confirmado.
 * Se nunca houve pagamento, usa effectiveDate da apólice + 30 dias.
 */
@Injectable()
export class CalculateNextDueDateService {
  constructor(
    @InjectRepository(PremiumPayment)
    private readonly paymentsRepo: Repository<PremiumPayment>,
  ) {}

  async call(policy: Policy | null): Promise<Result<string>> {
    if (!policy) {
      return Result.failure({ message: 'Policy is required' });
    }

    const lastPaid = await this.paymentsRepo.findOne({
      where: { policyId: policy.id, status: 'paid' },
      order: { dueDate: 'DESC' },
    });

    let nextDate: Date;
    if (lastPaid) {
      const last = new Date(lastPaid.dueDate);
      nextDate = new Date(last.getFullYear(), last.getMonth() + 1, 5);
    } else {
      const effective = new Date(policy.effectiveDate);
      nextDate = new Date(effective);
      nextDate.setDate(nextDate.getDate() + 30);
    }

    return Result.success(nextDate.toISOString().split('T')[0]);
  }
}
