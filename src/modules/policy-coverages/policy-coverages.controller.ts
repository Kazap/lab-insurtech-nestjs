import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy } from '../policies/policy.entity';
import { PiiMaskerService } from 'src/common/pii/pii-masker.service';

@Controller('policies/:policyId/coverages')
export class PolicyCoveragesController {
  constructor(
    @InjectRepository(Policy)
    private readonly policiesRepo: Repository<Policy>,
  ) {}

  // Policyholder mascarado (LGPD); coverages formatadas em reais. 404 se apólice inexistente.
  @Get()
  async index(@Param('policyId', ParseIntPipe) policyId: number) {
    const policy = await this.policiesRepo.findOne({
      where: { id: policyId },
      relations: ['policyholder', 'policyCoverages'],
    });

    if (!policy) {
      throw new NotFoundException(`Policy ${policyId} not found`);
    }

    return {
      policyId: policy.id,
      policyholder: {
        id: policy.policyholder.id,
        name: policy.policyholder.name,
        cpf: PiiMaskerService.maskCpf(policy.policyholder.cpf),
        email: PiiMaskerService.maskEmail(policy.policyholder.email),
        phone: PiiMaskerService.maskPhone(policy.policyholder.phone),
      },
      coverages: (policy.policyCoverages ?? []).map((c) => ({
        id: c.id,
        coverageType: c.coverageType,
        maxCoverage: this.formatCents(c.maxCoverageCents),
        deductible: this.formatCents(c.deductibleCents),
        coveragePercentage: c.coveragePercentage,
      })),
    };
  }

  private formatCents(cents: number | null): string | null {
    if (cents === null || cents === undefined) return null;
    return `R$ ${(cents / 100).toFixed(2)}`;
  }
}
