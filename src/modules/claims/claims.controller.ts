import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Claim } from './claim.entity';
import { Policy } from '../policies/policy.entity';
import { PolicyCoverage } from '../policy-coverages/policy-coverage.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import {
  EvaluateEligibilityService,
  EligibilityError,
} from './services/evaluate-eligibility.service';

@Controller('claims')
export class ClaimsController {
  constructor(
    @InjectRepository(Claim) private readonly claimsRepo: Repository<Claim>,
    @InjectRepository(Policy) private readonly policiesRepo: Repository<Policy>,
    @InjectRepository(PolicyCoverage)
    private readonly coveragesRepo: Repository<PolicyCoverage>,
    private readonly evaluateEligibility: EvaluateEligibilityService,
  ) {}

  /**
   * GET /api/v1/policyholders/:id/claims
   *
   * NÃO IMPLEMENTADO ainda — alvo da demo da Sessão 4.
   * Anderson vai implementar este endpoint durante plan mode + execução,
   * com paginação cursor, máscara de CPF e filtro por status.
   *
   * Rota declarada em PolicyholdersModule (rota aninhada).
   */
  // @Get(...)
  // async index(...) { ... }

  /**
   * POST /api/v1/claims
   */
  @Post()
  async create(@Body() dto: CreateClaimDto) {
    const policy = await this.policiesRepo.findOne({
      where: { id: dto.policyId },
    });
    if (!policy) {
      throw new NotFoundException(`Policy ${dto.policyId} not found`);
    }
    const policyCoverage = await this.coveragesRepo.findOne({
      where: { id: dto.policyCoverageId },
    });
    if (!policyCoverage) {
      throw new NotFoundException(
        `PolicyCoverage ${dto.policyCoverageId} not found`,
      );
    }

    const claim = this.claimsRepo.create({
      policyId: dto.policyId,
      policyCoverageId: dto.policyCoverageId,
      incidentDate: dto.incidentDate,
      description: dto.description,
      requestedAmountCents: dto.requestedAmountCents,
      status: 'open',
    });
    claim.policy = policy;
    claim.policyCoverage = policyCoverage;

    try {
      const result = await this.evaluateEligibility.call(claim);
      if (result.isFailure) {
        throw new BadRequestException({
          error: result.message,
          code: result.code,
        });
      }
    } catch (e) {
      // FIXME(débito MVP): este rescue só existe porque EvaluateEligibility
      // ainda levanta exception em vez de retornar Result. Remover quando
      // o service for unificado.
      if (e instanceof EligibilityError) {
        throw new BadRequestException({ error: e.message });
      }
      throw e;
    }

    const saved = await this.claimsRepo.save(claim);
    return this.serializeClaim(saved);
  }

  /**
   * GET /api/v1/claims/:id
   */
  @Get(':id')
  async show(@Param('id', ParseIntPipe) id: number) {
    const claim = await this.claimsRepo.findOne({ where: { id } });
    if (!claim) {
      throw new NotFoundException(`Claim ${id} not found`);
    }
    return this.serializeClaim(claim);
  }

  private serializeClaim(claim: Claim) {
    return {
      id: claim.id,
      status: claim.status,
      incidentDate: claim.incidentDate,
      description: claim.description,
      requestedAmount: this.formatCents(claim.requestedAmountCents),
      payoutAmount: this.formatCents(claim.payoutAmountCents),
      createdAt: claim.createdAt,
    };
  }

  private formatCents(cents: number | null): string | null {
    if (cents === null || cents === undefined) return null;
    return `R$ ${(cents / 100).toFixed(2)}`;
  }
}
