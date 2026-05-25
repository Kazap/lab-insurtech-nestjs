import { Policy } from './policy.entity';

describe('Policy entity', () => {
  // TODO(débito MVP): spec sem casos de borda críticos.
  // Falta testar transições de status, validações de vigência, etc.

  describe('inEffect', () => {
    function buildPolicy(opts: {
      status?: 'active' | 'suspended' | 'canceled';
      effectiveDate?: string;
      expirationDate?: string;
    }): Policy {
      const p = new Policy();
      p.status = opts.status ?? 'active';
      p.effectiveDate = opts.effectiveDate ?? '2026-01-01';
      p.expirationDate = opts.expirationDate ?? '2026-12-31';
      return p;
    }

    it('retorna true para apólice ativa dentro da vigência', () => {
      const policy = buildPolicy({});
      const today = new Date('2026-06-15');
      expect(policy.inEffect(today)).toBe(true);
    });

    it('retorna false quando status é suspended', () => {
      const policy = buildPolicy({ status: 'suspended' });
      const today = new Date('2026-06-15');
      expect(policy.inEffect(today)).toBe(false);
    });

    it('retorna false quando status é canceled', () => {
      const policy = buildPolicy({ status: 'canceled' });
      const today = new Date('2026-06-15');
      expect(policy.inEffect(today)).toBe(false);
    });

    it('retorna false após expirationDate', () => {
      const policy = buildPolicy({});
      const tomorrow = new Date('2027-01-01');
      expect(policy.inEffect(tomorrow)).toBe(false);
    });

    it('retorna false antes do effectiveDate', () => {
      const policy = buildPolicy({});
      const past = new Date('2025-12-31');
      expect(policy.inEffect(past)).toBe(false);
    });
  });
});
