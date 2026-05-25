import {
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

export type PaymentStatus = 'pending' | 'paid' | 'overdue';

/**
 * Pagamento mensal do prêmio da apólice.
 */
@Entity('premium_payments')
@Index(['status'])
@Index(['dueDate'])
export class PremiumPayment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'policy_id' })
  policyId: number;

  @ManyToOne(() => Policy, (p) => p.premiumPayments)
  @JoinColumn({ name: 'policy_id' })
  policy: Policy;

  @Column({ type: 'date', name: 'reference_month' })
  referenceMonth: string;

  @Column({ type: 'date', name: 'due_date' })
  dueDate: string;

  @Column({ type: 'integer', name: 'amount_cents' })
  amountCents: number;

  @Column({ default: 'pending' })
  status: PaymentStatus;

  @Column({ type: 'datetime', nullable: true, name: 'paid_at' })
  paidAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  /**
   * TODO(débito MVP): este método é replicado inline em 3 controllers
   * (PoliciesController.show, PolicyholdersController.show, futuro PremiumPaymentsController.index).
   * Centralizar em um service ou query method.
   */
  isOverdue(): boolean {
    if (this.status === 'paid') return false;
    const today = new Date().toISOString().split('T')[0];
    return today > this.dueDate;
  }
}
