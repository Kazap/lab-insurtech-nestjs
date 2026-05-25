import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Policy } from '../policies/policy.entity';
import { PolicyCoverage } from '../policy-coverages/policy-coverage.entity';

export const CLAIM_STATUSES = [
  'open',
  'under_review',
  'approved',
  'paid',
  'rejected',
] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

/**
 * Sinistro: evento que dispara cobertura da apólice.
 */
@Entity('claims')
@Index(['status'])
@Index(['incidentDate'])
@Index(['policyId', 'status'])
export class Claim {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'policy_id' })
  policyId: number;

  @ManyToOne(() => Policy, (p) => p.claims)
  @JoinColumn({ name: 'policy_id' })
  policy: Policy;

  @Column({ name: 'policy_coverage_id' })
  policyCoverageId: number;

  @ManyToOne(() => PolicyCoverage, (pc) => pc.claims)
  @JoinColumn({ name: 'policy_coverage_id' })
  policyCoverage: PolicyCoverage;

  /**
   * status possíveis: open → under_review → approved → paid
   *                                                  → rejected
   *
   * FIXME(débito MVP): sem state machine — campo é string livre.
   * Permite `claim.status = 'paid'` direto sem passar por approved.
   * Migrar para enum tipado + transições validadas.
   */
  @Column({ default: 'open' })
  status: ClaimStatus;

  @Column({ type: 'date', name: 'incident_date' })
  incidentDate: string;

  @Column('text')
  description: string;

  @Column({ type: 'integer', name: 'requested_amount_cents' })
  requestedAmountCents: number;

  @Column({ type: 'integer', name: 'payout_amount_cents', nullable: true })
  payoutAmountCents: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  /**
   * TODO(débito MVP): validações ausentes.
   * 1. incidentDate deveria estar dentro da vigência da apólice
   * 2. coverageType do claim deveria estar entre as coverages contratadas
   * 3. requestedAmount não deveria exceder coverageAmount da apólice
   * Veja issue #42 no Jira interno.
   */

  /**
   * FIXME(débito MVP): regra de negócio em callback @BeforeInsert/@BeforeUpdate.
   * Cálculo de indenização está acoplado ao lifecycle da entity, dificultando
   * teste isolado e impossibilitando reuso (ex: simular indenização antes de
   * criar o claim).
   * Extrair para CalculatePayoutAmountService.
   */
  @BeforeInsert()
  @BeforeUpdate()
  calculatePayoutAmount() {
    if (!this.policyCoverage || !this.policy) return;

    // Aplica franquia
    const afterDeductible =
      this.requestedAmountCents - this.policyCoverage.deductibleCents;
    if (afterDeductible <= 0) {
      this.payoutAmountCents = 0;
      return;
    }

    // Aplica percentual de cobertura
    const proportional = Math.floor(
      (afterDeductible * this.policyCoverage.coveragePercentage) / 100,
    );

    // Limita ao máximo da cobertura e ao valor segurado da apólice
    this.payoutAmountCents = Math.min(
      proportional,
      this.policyCoverage.maxCoverageCents,
      this.policy.coverageAmountCents,
    );
  }
}
