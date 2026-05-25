import { Controller, Get, HttpStatus, Param, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('policies/:policyId/coverages')
export class PolicyCoveragesController {
  /**
   * GET /api/v1/policies/:policyId/coverages
   *
   * NÃO IMPLEMENTADO ainda — feature A do hands-on da Sessão 4.
   * Aluno deve implementar listagem com valor em reais e franquia em percentual.
   */
  @Get()
  index(@Param('policyId') _policyId: string, @Res() res: Response) {
    return res
      .status(HttpStatus.NOT_IMPLEMENTED)
      .json({ todo: 'feature A do hands-on' });
  }
}
