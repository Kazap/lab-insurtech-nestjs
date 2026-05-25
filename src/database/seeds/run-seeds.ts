import 'reflect-metadata';
import dataSource from '../data-source';
import { Policyholder } from '../../modules/policyholders/policyholder.entity';
import { Policy, PolicyType } from '../../modules/policies/policy.entity';
import {
  PolicyCoverage,
  CoverageType,
} from '../../modules/policy-coverages/policy-coverage.entity';
import { Claim, ClaimStatus } from '../../modules/claims/claim.entity';
import { PremiumPayment } from '../../modules/premium-payments/premium-payment.entity';
import { faker } from '@faker-js/faker';

faker.seed(42);

function generateCpf(): string {
  // CPF fake válido formato (não usar em produção real)
  const digits = Array.from({ length: 11 }, () =>
    Math.floor(Math.random() * 10),
  ).join('');
  return digits;
}

function randomDate(daysBack: number, daysForward: number): string {
  const now = Date.now();
  const ms =
    now + (Math.random() * (daysForward + daysBack) - daysBack) * 86400000;
  return new Date(ms).toISOString().split('T')[0];
}

async function run() {
  await dataSource.initialize();
  console.log('Limpando dados antigos...');

  await dataSource.query('DELETE FROM premium_payments');
  await dataSource.query('DELETE FROM claims');
  await dataSource.query('DELETE FROM policy_coverages');
  await dataSource.query('DELETE FROM policies');
  await dataSource.query('DELETE FROM policyholders');

  const phRepo = dataSource.getRepository(Policyholder);
  const policyRepo = dataSource.getRepository(Policy);
  const coverageRepo = dataSource.getRepository(PolicyCoverage);
  const claimRepo = dataSource.getRepository(Claim);
  const paymentRepo = dataSource.getRepository(PremiumPayment);

  console.log('Criando policyholders...');
  const policyholders: Policyholder[] = [];
  for (let i = 0; i < 5; i++) {
    const ph = phRepo.create({
      name: faker.person.fullName(),
      cpf: generateCpf(),
      email: faker.internet.email(),
      phone: `11${faker.number.int({ min: 900000000, max: 999999999 })}`,
      birthdate: randomDate(365 * 60, -365 * 25),
      riskProfile: faker.helpers.arrayElement(['low', 'medium', 'high']),
    });
    policyholders.push(await phRepo.save(ph));
  }

  console.log('Criando policies + policy_coverages...');
  const policies: Policy[] = [];
  for (const ph of policyholders) {
    const numPolicies = faker.number.int({ min: 1, max: 2 });
    for (let j = 0; j < numPolicies; j++) {
      const policyType = faker.helpers.arrayElement([
        'auto',
        'home',
        'life',
      ]) as PolicyType;
      const effective = randomDate(400, -60);
      const expiration = new Date(effective);
      expiration.setFullYear(expiration.getFullYear() + 1);

      const policy = policyRepo.create({
        policyholderId: ph.id,
        policyType,
        status: 'active',
        effectiveDate: effective,
        expirationDate: expiration.toISOString().split('T')[0],
        coverageAmountCents: faker.number.int({ min: 5000000, max: 50000000 }),
        monthlyPremiumCents: faker.number.int({ min: 10000, max: 50000 }),
      });
      const saved = await policyRepo.save(policy);
      policies.push(saved);

      // Coberturas por tipo
      const coveragesForType: Record<PolicyType, CoverageType[]> = {
        auto: ['collision', 'theft', 'third_party'],
        home: ['fire', 'theft', 'flood'],
        life: ['natural_death', 'accidental_death', 'disability'],
      };
      const types = coveragesForType[policyType];
      for (const ctype of faker.helpers.arrayElements(
        types,
        faker.number.int({ min: 1, max: types.length }),
      )) {
        await coverageRepo.save(
          coverageRepo.create({
            policyId: saved.id,
            coverageType: ctype,
            maxCoverageCents: faker.number.int({
              min: 1000000,
              max: 20000000,
            }),
            deductibleCents: faker.number.int({ min: 0, max: 500000 }),
            coveragePercentage: faker.helpers.arrayElement([80, 90, 100]),
          }),
        );
      }
    }
  }

  console.log('Criando claims...');
  for (const policy of policies) {
    const coverages = await coverageRepo.find({
      where: { policyId: policy.id },
    });
    if (coverages.length === 0) continue;

    const numClaims = faker.number.int({ min: 0, max: 3 });
    for (let k = 0; k < numClaims; k++) {
      const cov = faker.helpers.arrayElement(coverages);
      const startDate = new Date(policy.effectiveDate);
      const endDate = new Date(policy.expirationDate);
      const incidentTime =
        startDate.getTime() +
        Math.random() * (endDate.getTime() - startDate.getTime());

      const claim = claimRepo.create({
        policyId: policy.id,
        policyCoverageId: cov.id,
        status: faker.helpers.arrayElement<ClaimStatus>([
          'open',
          'under_review',
          'approved',
          'paid',
          'rejected',
        ]),
        incidentDate: new Date(incidentTime).toISOString().split('T')[0],
        description: faker.lorem.sentence(8),
        requestedAmountCents: faker.number.int({ min: 100000, max: 5000000 }),
      });
      // Atrelar para que @BeforeInsert tenha contexto
      claim.policy = policy;
      claim.policyCoverage = cov;
      await claimRepo.save(claim);
    }
  }

  console.log('Criando premium_payments...');
  for (const policy of policies) {
    const start = new Date(policy.effectiveDate);
    const monthsElapsed = Math.max(
      0,
      Math.min(
        12,
        Math.floor((Date.now() - start.getTime()) / (30 * 86400000)),
      ),
    );
    for (let m = 0; m < monthsElapsed; m++) {
      const due = new Date(start);
      due.setMonth(due.getMonth() + m + 1);
      const dueStr = due.toISOString().split('T')[0];
      const past = due.getTime() < Date.now() - 5 * 86400000;

      await paymentRepo.save(
        paymentRepo.create({
          policyId: policy.id,
          referenceMonth: new Date(due.getFullYear(), due.getMonth(), 1)
            .toISOString()
            .split('T')[0],
          dueDate: dueStr,
          amountCents: policy.monthlyPremiumCents,
          status: past ? 'paid' : 'pending',
          paidAt: past ? new Date(due.getTime() + 86400000) : null,
        }),
      );
    }
  }

  console.log('\n✓ Seeds completos.');
  console.log(`  - ${await phRepo.count()} policyholders`);
  console.log(`  - ${await policyRepo.count()} policies`);
  console.log(`  - ${await coverageRepo.count()} policy_coverages`);
  console.log(`  - ${await claimRepo.count()} claims`);
  console.log(`  - ${await paymentRepo.count()} premium_payments`);

  await dataSource.destroy();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
