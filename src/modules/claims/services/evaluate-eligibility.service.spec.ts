import { Test, TestingModule } from '@nestjs/testing';
import {
  EvaluateEligibilityService,
  EligibilityError,
} from './evaluate-eligibility.service';
import { Claim } from '../claim.entity';
import { Policy } from '../../policies/policy.entity';

describe('EvaluateEligibilityService', () => {
  let service: EvaluateEligibilityService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EvaluateEligibilityService],
    }).compile();

    service = module.get(EvaluateEligibilityService);
  });

  // FIXME(débito MVP): este spec evidencia o vício de retornos inconsistentes.
  // Alguns paths retornam Result, outros levantam EligibilityError.
  // Quando o service for unificado, todos os testes devem usar pattern Result.

  describe('retornos via Result (caminho correto)', () => {
    it('retorna failure quando claim é null', async () => {
      const result = await service.call(null);
      expect(result.isFailure).toBe(true);
      expect(result.message).toMatch(/nil|null/i);
    });

    it('retorna failure quando policy está ausente', async () => {
      const claim = { policy: null } as unknown as Claim;
      const result = await service.call(claim);
      expect(result.isFailure).toBe(true);
      expect(result.message).toMatch(/policy/i);
    });

    it('retorna failure quando incidentDate é após expiration', async () => {
      const policy = {
        status: 'active',
        expirationDate: '2025-12-31',
      } as Policy;
      const claim = {
        policy,
        incidentDate: '2026-01-15',
      } as Claim;

      const result = await service.call(claim);
      expect(result.isFailure).toBe(true);
      expect(result.code).toBe('expired_policy');
    });

    it('retorna success quando tudo está OK', async () => {
      const policy = {
        status: 'active',
        expirationDate: '2026-12-31',
      } as Policy;
      const claim = {
        policy,
        incidentDate: '2026-05-15',
      } as Claim;

      const result = await service.call(claim);
      expect(result.isSuccess).toBe(true);
    });
  });

  describe('retornos via exception (vício pedagógico)', () => {
    it('levanta EligibilityError quando policy está suspended', async () => {
      const policy = { status: 'suspended' } as Policy;
      const claim = { policy } as Claim;

      await expect(service.call(claim)).rejects.toThrow(EligibilityError);
      await expect(service.call(claim)).rejects.toThrow(/not active/i);
    });
  });
});
