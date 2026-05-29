import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PolicyCoveragesController } from './policy-coverages.controller';
import { Policy } from '../policies/policy.entity';
import { Policyholder } from '../policyholders/policyholder.entity';
import { PolicyCoverage } from './policy-coverage.entity';

const makePolicyholder = (
  overrides: Partial<Policyholder> = {},
): Policyholder =>
  ({
    id: 1,
    name: 'Ana Souza',
    cpf: '123.456.789-89',
    email: 'ana@gmail.com',
    phone: '(11) 91234-5678',
    ...overrides,
  }) as unknown as Policyholder;

const makeCoverage = (
  overrides: Partial<PolicyCoverage> = {},
): PolicyCoverage =>
  ({
    id: 1,
    coverageType: 'collision',
    maxCoverageCents: 5000000,
    deductibleCents: 100000,
    coveragePercentage: 100,
    ...overrides,
  }) as unknown as PolicyCoverage;

const makePolicy = (overrides: Partial<Policy> = {}): Policy =>
  ({
    id: 1,
    policyholder: makePolicyholder(),
    policyCoverages: [makeCoverage()],
    ...overrides,
  }) as unknown as Policy;

describe('PolicyCoveragesController', () => {
  let controller: PolicyCoveragesController;
  let policiesRepo: jest.Mocked<Repository<Policy>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PolicyCoveragesController],
      providers: [
        {
          provide: getRepositoryToken(Policy),
          useValue: { findOne: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(PolicyCoveragesController);
    policiesRepo = module.get(getRepositoryToken(Policy));
  });

  describe('200 — apólice com coberturas', () => {
    it('retorna policyId, policyholder mascarado e lista de coberturas formatadas', async () => {
      const coverage1 = makeCoverage({
        id: 1,
        coverageType: 'collision',
        maxCoverageCents: 5000000,
        deductibleCents: 100000,
        coveragePercentage: 100,
      });
      const coverage2 = makeCoverage({
        id: 2,
        coverageType: 'theft',
        maxCoverageCents: 2000000,
        deductibleCents: 50000,
        coveragePercentage: 80,
      });
      policiesRepo.findOne.mockResolvedValue(
        makePolicy({ policyCoverages: [coverage1, coverage2] }),
      );

      const result = await controller.index(1);

      expect(result.policyId).toBe(1);
      expect(result.coverages).toHaveLength(2);
      expect(result.coverages[0].maxCoverage).toBe('R$ 50000.00');
      expect(result.coverages[0].deductible).toBe('R$ 1000.00');
      expect(result.coverages[0].coveragePercentage).toBe(100);
      expect(result.coverages[1].coverageType).toBe('theft');
      expect(result.coverages[1].maxCoverage).toBe('R$ 20000.00');
      expect(result.coverages[1].coveragePercentage).toBe(80);
    });

    it('mascara CPF do policyholder', async () => {
      policiesRepo.findOne.mockResolvedValue(makePolicy());

      const result = await controller.index(1);

      expect(result.policyholder.cpf).toBe('***.***.***-89');
    });

    it('mascara email e phone do policyholder', async () => {
      policiesRepo.findOne.mockResolvedValue(makePolicy());

      const result = await controller.index(1);

      expect(result.policyholder.email).toBe('a***@gmail.com');
      expect(result.policyholder.phone).toBe('(11) ****-5678');
    });
  });

  describe('200 — apólice sem coberturas', () => {
    it('retorna coverages como array vazio e policyholder mascarado', async () => {
      policiesRepo.findOne.mockResolvedValue(
        makePolicy({ policyCoverages: [] }),
      );

      const result = await controller.index(1);

      expect(result.coverages).toEqual([]);
      expect(result.policyholder.name).toBe('Ana Souza');
      expect(result.policyholder.cpf).toBe('***.***.***-89');
    });
  });

  describe('404 — apólice inexistente', () => {
    it('lança NotFoundException quando a apólice não existe', async () => {
      policiesRepo.findOne.mockResolvedValue(null);

      await expect(controller.index(999)).rejects.toThrow(NotFoundException);
      await expect(controller.index(999)).rejects.toThrow(/999/);
    });
  });
});
