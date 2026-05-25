import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy, PolicyStatus } from './policy.entity';

@Injectable()
export class PoliciesService {
  constructor(
    @InjectRepository(Policy)
    private readonly policiesRepo: Repository<Policy>,
  ) {}

  /**
   * FIXME(débito MVP): SQL injection clássico.
   * Concatena strings em SQL raw em vez de usar parâmetros.
   * Foi escrito no MVP de 2020. Tem teste passando, mas é vulnerável.
   *
   * Exemplo de exploit:
   *   filters.cpf = "' OR '1'='1"
   *
   * Refactor: usar queryBuilder com .andWhere('p.cpf = :cpf', { cpf })
   */
  async searchByFilters(filters: {
    cpf?: string;
    status?: PolicyStatus;
  }): Promise<Policy[]> {
    const conditions: string[] = [];

    if (filters.cpf) {
      conditions.push(`policyholders.cpf = '${filters.cpf}'`);
    }
    if (filters.status) {
      conditions.push(`policies.status = '${filters.status}'`);
    }

    if (conditions.length === 0) {
      return this.policiesRepo.find();
    }

    return this.policiesRepo
      .createQueryBuilder('policies')
      .innerJoinAndSelect('policies.policyholder', 'policyholders')
      .where(conditions.join(' AND '))
      .getMany();
  }
}
