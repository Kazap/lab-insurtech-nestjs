import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policyholder } from './policyholder.entity';
import { Policy } from '../policies/policy.entity';
import { PiiMaskerService } from 'src/common/pii/pii-masker.service';

@Controller('policyholders')
export class PolicyholdersController {
  constructor(
    @InjectRepository(Policyholder)
    private readonly policyholdersRepo: Repository<Policyholder>,
    @InjectRepository(Policy)
    private readonly policiesRepo: Repository<Policy>,
  ) {}

  /**
   * GET /api/v1/policyholders/:id
   *
   * Endpoint correto: usa PiiMaskerService para dados sensíveis.
   */
  @Get(':id')
  async show(@Param('id', ParseIntPipe) id: number) {
    const policyholder = await this.policyholdersRepo.findOne({
      where: { id },
    });
    if (!policyholder) {
      throw new NotFoundException(`Policyholder ${id} not found`);
    }

    const activePoliciesCount = await this.policiesRepo.count({
      where: { policyholderId: id, status: 'active' },
    });

    return {
      id: policyholder.id,
      name: policyholder.name,
      cpf: PiiMaskerService.maskCpf(policyholder.cpf),
      email: PiiMaskerService.maskEmail(policyholder.email),
      phone: PiiMaskerService.maskPhone(policyholder.phone),
      age: policyholder.age,
      riskProfile: policyholder.riskProfile,
      activePoliciesCount,
    };
  }
}
