import { Claim } from './claim.entity';
import { Policy } from '../policies/policy.entity';
import { PolicyCoverage } from '../policy-coverages/policy-coverage.entity';

describe('Claim entity', () => {
  // FIXME(débito MVP): testes a seguir são acoplados ao callback @BeforeInsert/@BeforeUpdate.
  // Estamos testando o efeito colateral de calculatePayoutAmount() em vez
  // de testar uma chamada isolada à lógica de cálculo.
  // Quando CalculatePayoutAmountService for extraído (S4 hands-on feature C),
  // mover esses testes para o spec do service object.

  function buildClaim(opts: {
    requestedAmountCents: number;
    deductibleCents?: number;
    coveragePercentage?: number;
    maxCoverageCents?: number;
    policyCoverageAmountCents?: number;
  }): Claim {
    const claim = new Claim();
    claim.requestedAmountCents = opts.requestedAmountCents;
    claim.policy = {
      coverageAmountCents: opts.policyCoverageAmountCents ?? 100_000_00,
    } as Policy;
    claim.policyCoverage = {
      maxCoverageCents: opts.maxCoverageCents ?? 50_000_00,
      deductibleCents: opts.deductibleCents ?? 1_000_00,
      coveragePercentage: opts.coveragePercentage ?? 100,
    } as PolicyCoverage;
    return claim;
  }

  describe('@BeforeInsert/@BeforeUpdate calculatePayoutAmount', () => {
    it('subtrai franquia do valor solicitado', () => {
      const claim = buildClaim({ requestedAmountCents: 10_000_00 });
      claim.calculatePayoutAmount();
      // 10.000 - 1.000 = 9.000 (100% de cobertura)
      expect(claim.payoutAmountCents).toBe(9_000_00);
    });

    it('aplica percentual de cobertura', () => {
      const claim = buildClaim({
        requestedAmountCents: 10_000_00,
        coveragePercentage: 80,
      });
      claim.calculatePayoutAmount();
      // (10.000 - 1.000) * 0.8 = 7.200
      expect(claim.payoutAmountCents).toBe(7_200_00);
    });

    it('limita ao maxCoverageCents da cobertura', () => {
      const claim = buildClaim({
        requestedAmountCents: 100_000_00,
        maxCoverageCents: 5_000_00,
      });
      claim.calculatePayoutAmount();
      expect(claim.payoutAmountCents).toBe(5_000_00);
    });

    it('retorna zero quando valor solicitado é menor que franquia', () => {
      const claim = buildClaim({
        requestedAmountCents: 500_00,
        deductibleCents: 1_000_00,
      });
      claim.calculatePayoutAmount();
      expect(claim.payoutAmountCents).toBe(0);
    });

    it('limita ao coverageAmount da policy quando este é menor', () => {
      const claim = buildClaim({
        requestedAmountCents: 100_000_00,
        maxCoverageCents: 50_000_00,
        policyCoverageAmountCents: 30_000_00,
      });
      claim.calculatePayoutAmount();
      expect(claim.payoutAmountCents).toBe(30_000_00);
    });

    it('não calcula quando policy ou policyCoverage estão ausentes', () => {
      const claim = new Claim();
      claim.requestedAmountCents = 10_000_00;
      claim.calculatePayoutAmount();
      expect(claim.payoutAmountCents).toBeUndefined();
    });
  });
});
