import { Result } from './result';

describe('Result', () => {
  describe('success', () => {
    it('cria resultado bem-sucedido com data', () => {
      const result = Result.success({ id: 1 });
      expect(result.isSuccess).toBe(true);
      expect(result.isFailure).toBe(false);
      expect(result.data).toEqual({ id: 1 });
      expect(result.message).toBeUndefined();
    });

    it('permite data vazia', () => {
      const result = Result.success();
      expect(result.isSuccess).toBe(true);
      expect(result.data).toBeUndefined();
    });
  });

  describe('failure', () => {
    it('cria resultado de falha com mensagem', () => {
      const result = Result.failure({ message: 'Algo deu errado' });
      expect(result.isFailure).toBe(true);
      expect(result.isSuccess).toBe(false);
      expect(result.message).toBe('Algo deu errado');
    });

    it('aceita código opcional', () => {
      const result = Result.failure({
        message: 'Não autorizado',
        code: 'unauthorized',
      });
      expect(result.code).toBe('unauthorized');
    });
  });
});
