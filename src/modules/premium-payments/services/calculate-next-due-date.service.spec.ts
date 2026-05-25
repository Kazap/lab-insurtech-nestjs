import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalculateNextDueDateService } from './calculate-next-due-date.service';
import { PremiumPayment } from '../premium-payment.entity';
import { Policy } from '../../policies/policy.entity';

describe('CalculateNextDueDateService', () => {
  let service: CalculateNextDueDateService;
  let paymentsRepo: jest.Mocked<Repository<PremiumPayment>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CalculateNextDueDateService,
        {
          provide: getRepositoryToken(PremiumPayment),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(CalculateNextDueDateService);
    paymentsRepo = module.get(getRepositoryToken(PremiumPayment));
  });

  it('retorna failure quando policy é null', async () => {
    const result = await service.call(null);
    expect(result.isFailure).toBe(true);
    expect(result.message).toMatch(/required/i);
  });

  describe('quando não há pagamentos anteriores', () => {
    it('retorna effectiveDate + 30 dias', async () => {
      paymentsRepo.findOne.mockResolvedValue(null);

      const policy = { id: 1, effectiveDate: '2026-01-01' } as Policy;
      const result = await service.call(policy);

      expect(result.isSuccess).toBe(true);
      expect(result.data).toBe('2026-01-31');
    });
  });

  describe('quando há pagamento confirmado', () => {
    it('retorna dia 5 do mês seguinte ao último pagamento', async () => {
      paymentsRepo.findOne.mockResolvedValue({
        dueDate: '2026-05-05',
      } as PremiumPayment);

      const policy = { id: 1, effectiveDate: '2026-01-01' } as Policy;
      const result = await service.call(policy);

      expect(result.data).toBe('2026-06-05');
    });
  });
});
