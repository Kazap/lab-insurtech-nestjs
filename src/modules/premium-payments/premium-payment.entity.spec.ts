import { PremiumPayment } from './premium-payment.entity';

describe('PremiumPayment entity', () => {
  function buildPayment(opts: {
    status?: 'pending' | 'paid' | 'overdue';
    dueDate?: string;
  }): PremiumPayment {
    const p = new PremiumPayment();
    p.status = opts.status ?? 'pending';
    p.dueDate = opts.dueDate ?? '2026-12-31';
    return p;
  }

  describe('isOverdue', () => {
    beforeAll(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-06-15T12:00:00Z'));
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('retorna true quando dueDate passou e status é pending', () => {
      const payment = buildPayment({
        status: 'pending',
        dueDate: '2026-06-10',
      });
      expect(payment.isOverdue()).toBe(true);
    });

    it('retorna false quando status é paid mesmo após dueDate', () => {
      const payment = buildPayment({
        status: 'paid',
        dueDate: '2026-06-10',
      });
      expect(payment.isOverdue()).toBe(false);
    });

    it('retorna false quando dueDate está no futuro', () => {
      const payment = buildPayment({
        status: 'pending',
        dueDate: '2026-12-31',
      });
      expect(payment.isOverdue()).toBe(false);
    });
  });
});
