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
import { Policyholder } from '../policyholders/policyholder.entity';
import { PolicyCoverage } from '../policy-coverages/policy-coverage.entity';
import { Claim } from '../claims/claim.entity';
import { PremiumPayment } from '../premium-payments/premium-payment.entity';

export type PolicyType = 'auto' | 'home' | 'life';
export type PolicyStatus = 'active' | 'suspended' | 'canceled';

@Entity('policies')
@Index(['status'])
@Index(['policyholderId', 'status'])
export class Policy {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'policyholder_id' })
  policyholderId: number;

  @ManyToOne(() => Policyholder, (ph) => ph.policies)
  @JoinColumn({ name: 'policyholder_id' })
  policyholder: Policyholder;

  @Column({ name: 'policy_type' })
  policyType: PolicyType;

  @Column({ default: 'active' })
  status: PolicyStatus;

  @Column({ type: 'date', name: 'effective_date' })
  effectiveDate: string;

  @Column({ type: 'date', name: 'expiration_date' })
  expirationDate: string;

  @Column({ type: 'integer', name: 'coverage_amount_cents' })
  coverageAmountCents: number;

  @Column({ type: 'integer', name: 'monthly_premium_cents' })
  monthlyPremiumCents: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => PolicyCoverage, (pc) => pc.policy)
  policyCoverages: PolicyCoverage[];

  @OneToMany(() => Claim, (c) => c.policy)
  claims: Claim[];

  @OneToMany(() => PremiumPayment, (pp) => pp.policy)
  premiumPayments: PremiumPayment[];

  /**
   * Apólice está dentro do período de vigência hoje?
   */
  inEffect(onDate: Date = new Date()): boolean {
    if (this.status !== 'active') return false;
    const checkDate = onDate.toISOString().split('T')[0];
    return this.effectiveDate <= checkDate && checkDate <= this.expirationDate;
  }
}
