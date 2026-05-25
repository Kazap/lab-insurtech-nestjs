import { Policyholder } from './policyholder.entity';

describe('Policyholder entity', () => {
  describe('age getter', () => {
    beforeAll(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-06-15T12:00:00Z'));
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('calcula idade quando aniversário já passou no ano', () => {
      const ph = new Policyholder();
      ph.birthdate = '1990-03-10';
      expect(ph.age).toBe(36);
    });

    it('calcula idade quando aniversário ainda não chegou', () => {
      const ph = new Policyholder();
      ph.birthdate = '1990-09-20';
      expect(ph.age).toBe(35);
    });

    it('retorna null quando birthdate é undefined', () => {
      const ph = new Policyholder();
      expect(ph.age).toBeNull();
    });
  });
});
