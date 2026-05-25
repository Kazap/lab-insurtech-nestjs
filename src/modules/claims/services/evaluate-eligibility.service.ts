import { Injectable } from '@nestjs/common';
import { Claim } from '../claim.entity';
import { Result } from 'src/common/result/result';

/**
 * Erro lançado quando a apólice não está ativa.
 *
 * FIXME(débito MVP): mistura paradigmas — alguns paths levantam essa exception,
 * outros retornam Result.failure. Veja convenção em CLAUDE.md: sempre Result.
 * Refactor pendente: unificar tudo via Result.
 */
export class EligibilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EligibilityError';
  }
}

@Injectable()
export class EvaluateEligibilityService {
  async call(claim: Claim | null): Promise<Result<Claim>> {
    // Estilo Result (correto)
    if (!claim) {
      return Result.failure({ message: 'Claim is nil' });
    }
    if (!claim.policy) {
      return Result.failure({ message: 'Policy is required' });
    }

    // Estilo exception (vício pedagógico - inconsistente)
    if (claim.policy.status !== 'active') {
      throw new EligibilityError('Policy not active');
    }

    // Mais um Result
    if (claim.incidentDate && claim.policy.expirationDate) {
      if (claim.incidentDate > claim.policy.expirationDate) {
        return Result.failure({
          message: 'Incident after policy expiration',
          code: 'expired_policy',
        });
      }
    }

    return Result.success(claim);
  }
}
