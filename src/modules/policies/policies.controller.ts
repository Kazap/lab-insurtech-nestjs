import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy } from './policy.entity';

@Controller('policies')
export class PoliciesController {
  constructor(
    @InjectRepository(Policy)
    private readonly policiesRepo: Repository<Policy>,
  ) {}

  /**
   * GET /api/v1/policies/:id
   *
   * FIXME(débito MVP): expõe CPF, email completo e telefone do policyholder.
   * Veja CLAUDE.md seção "PII e LGPD" — deve usar PiiMaskerService.
   * Issue #38 no Jira.
   */
  @Get(':id')
  async show(@Param('id', ParseIntPipe) id: number) {
    const policy = await this.policiesRepo.findOne({
      where: { id },
      relations: ['policyholder', 'policyCoverages'],
    });

    if (!policy) {
      throw new NotFoundException(`Policy ${id} not found`);
    }

    return {
      id: policy.id,
      policyType: policy.policyType,
      status: policy.status,
      effectiveDate: policy.effectiveDate,
      expirationDate: policy.expirationDate,
      coverageAmount: this.formatCents(policy.coverageAmountCents),
      monthlyPremium: this.formatCents(policy.monthlyPremiumCents),
      policyholder: policy.policyholder, // <-- PII exposta aqui (sem máscara)
      coverages: policy.policyCoverages.map((c) => ({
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
