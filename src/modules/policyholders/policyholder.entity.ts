import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Policy } from '../policies/policy.entity';

export type RiskProfile = 'low' | 'medium' | 'high';

@Entity('policyholders')
export class Policyholder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Index({ unique: true })
  @Column()
  cpf: string;

  @Index()
  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'date' })
  birthdate: string;

  /**
   * Perfil de risco usado em cálculo de prêmio.
   * low: histórico limpo, sem sinistros recorrentes
   * medium: 1-2 sinistros nos últimos 5 anos
   * high: 3+ sinistros ou perfil de alto risco (ex: corretor de auto vintage)
   */
  @Column({ default: 'medium' })
  riskProfile: RiskProfile;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Policy, (policy) => policy.policyholder)
  policies: Policy[];

  get age(): number | null {
    if (!this.birthdate) return null;
    const today = new Date();
    const birth = new Date(this.birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return age;
  }
}
