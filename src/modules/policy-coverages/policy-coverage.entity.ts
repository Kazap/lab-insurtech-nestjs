import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Policy } from '../policies/policy.entity';
import { Claim } from '../claims/claim.entity';

export const COVERAGE_TYPES = [
  'collision',
  'theft',
  'third_party',
  'fire',
  'flood',
  'natural_death',
  'accidental_death',
  'disability',
] as const;
export type CoverageType = (typeof COVERAGE_TYPES)[number];

/**
 * Cobertura específica dentro de uma apólice.
 * Cada apólice pode ter várias coberturas — ex: auto cobre colisão E roubo.
 */
@Entity('policy_coverages')
@Index(['coverageType'])
export class PolicyCoverage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'policy_id' })
  policyId: number;

  @ManyToOne(() => Policy, (p) => p.policyCoverages)
  @JoinColumn({ name: 'policy_id' })
  policy: Policy;

  @Column({ name: 'coverage_type' })
  coverageType: CoverageType;

  @Column({ type: 'integer', name: 'max_coverage_cents' })
  maxCoverageCents: number;

  @Column({ type: 'integer', name: 'deductible_cents', default: 0 })
  deductibleCents: number;

  @Column({ type: 'integer', name: 'coverage_percentage', default: 100 })
  coveragePercentage: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Claim, (c) => c.policyCoverage)
  claims: Claim[];
}
