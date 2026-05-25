import { PiiMaskerService } from './pii-masker.service';

describe('PiiMaskerService', () => {
  describe('maskCpf', () => {
    it('mascara CPF com formato padrão', () => {
      expect(PiiMaskerService.maskCpf('123.456.789-01')).toBe('***.***.***-01');
    });

    it('mascara CPF sem pontuação', () => {
      expect(PiiMaskerService.maskCpf('12345678901')).toBe('***.***.***-01');
    });

    it('retorna null para entrada vazia', () => {
      expect(PiiMaskerService.maskCpf(null)).toBeNull();
      expect(PiiMaskerService.maskCpf(undefined)).toBeNull();
      expect(PiiMaskerService.maskCpf('')).toBeNull();
    });

    it('retorna entrada original quando não é CPF válido', () => {
      expect(PiiMaskerService.maskCpf('abc')).toBe('abc');
    });
  });

  describe('maskEmail', () => {
    it('mantém primeiro caractere e mascara o resto do local', () => {
      expect(PiiMaskerService.maskEmail('joao@gmail.com')).toBe(
        'j***@gmail.com',
      );
    });

    it('preserva o domínio', () => {
      expect(PiiMaskerService.maskEmail('anderson@kazap.com.br')).toBe(
        'a***@kazap.com.br',
      );
    });

    it('retorna null para entrada vazia', () => {
      expect(PiiMaskerService.maskEmail(null)).toBeNull();
      expect(PiiMaskerService.maskEmail('')).toBeNull();
    });

    it('retorna entrada original quando não há @', () => {
      expect(PiiMaskerService.maskEmail('sem-arroba')).toBe('sem-arroba');
    });
  });

  describe('maskPhone', () => {
    it('mantém DDD e últimos 4 dígitos', () => {
      expect(PiiMaskerService.maskPhone('11987654321')).toBe('(11) ****-4321');
    });

    it('lida com formato brasileiro com pontuação', () => {
      expect(PiiMaskerService.maskPhone('(11) 98765-4321')).toBe(
        '(11) ****-4321',
      );
    });

    it('retorna null para entrada vazia', () => {
      expect(PiiMaskerService.maskPhone(null)).toBeNull();
    });

    it('retorna entrada original quando muito curta', () => {
      expect(PiiMaskerService.maskPhone('123')).toBe('123');
    });
  });
});
