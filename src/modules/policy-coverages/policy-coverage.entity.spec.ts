import { PolicyCoverage, COVERAGE_TYPES } from './policy-coverage.entity';

describe('PolicyCoverage entity', () => {
  // Em NestJS/TypeORM, a entity descreve apenas estrutura de coluna.
  // Validações de invariante de domínio vivem em DTOs (com class-validator)
  // ou em services dedicados. Este spec foca em estrutura e na enumeração
  // dos COVERAGE_TYPES suportados.

  describe('COVERAGE_TYPES', () => {
    it('expõe os 8 tipos de cobertura suportados', () => {
      expect(COVERAGE_TYPES).toHaveLength(8);
    });

    it('inclui coberturas de auto', () => {
      expect(COVERAGE_TYPES).toEqual(
        expect.arrayContaining(['collision', 'theft', 'third_party']),
      );
    });

    it('inclui coberturas de home', () => {
      expect(COVERAGE_TYPES).toEqual(
        expect.arrayContaining(['fire', 'theft', 'flood']),
      );
    });

    it('inclui coberturas de life', () => {
      expect(COVERAGE_TYPES).toEqual(
        expect.arrayContaining([
          'natural_death',
          'accidental_death',
          'disability',
        ]),
      );
    });
  });

  describe('instanciação', () => {
    it('aceita atribuição dos campos principais', () => {
      const pc = new PolicyCoverage();
      pc.policyId = 1;
      pc.coverageType = 'collision';
      pc.maxCoverageCents = 50_000_00;
      pc.deductibleCents = 1_000_00;
      pc.coveragePercentage = 100;

      expect(pc.policyId).toBe(1);
      expect(pc.coverageType).toBe('collision');
      expect(pc.maxCoverageCents).toBe(50_000_00);
      expect(pc.deductibleCents).toBe(1_000_00);
      expect(pc.coveragePercentage).toBe(100);
    });

    it('coveragePercentage acima de 100 é tecnicamente permitido em runtime — sinaliza que falta validador', () => {
      // FIXME(débito MVP): a entity TypeORM não impõe limite de 100 em
      // coveragePercentage. A invariante deveria estar no DTO de criação
      // (class-validator @Max(100)) ou em um service de validação.
      // Veja `notes/decisions.md` sobre onde colocar validações de invariante.
      const pc = new PolicyCoverage();
      pc.coveragePercentage = 150;
      expect(pc.coveragePercentage).toBe(150); // ❌ ideal seria rejeitar
    });
  });
});
