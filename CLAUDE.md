# SafeCover — Convenções do projeto (NestJS)

Insurtech brasileira fictícia para o **Treinamento Kazap de Codificação Assistida por IA com Claude Code**. Não é cliente real, não é código de produção.

## Cenário

SafeCover é uma insurtech brasileira fundada em 2020 como MVP (Express + Sequelize), modernizada para **NestJS 11** em 2025. Atende seguros de auto, residencial e vida para pessoas físicas. O time atravessou a migração de stack mas trouxe vícios herdados do MVP que ainda precisam ser pagos.

## Stack

- **Node.js 22 LTS**
- **NestJS 11** (TypeScript 5.6)
- **TypeORM 0.3** + SQLite (local), Postgres 15 (produção fictícia)
- **Jest** + supertest
- **class-validator** + **class-transformer**
- **ESLint 9** (flat config) + **Prettier**

## Domínio

- **Policyholder** — pessoa física que contrata seguro. Tem `cpf`, `email`, `phone`, `birthdate`, `riskProfile`.
- **Policy** — apólice. Pertence a um policyholder. Tem `policyType` (auto/home/life), `status` (active/suspended/canceled), `effectiveDate`, `expirationDate`, `coverageAmountCents`, `monthlyPremiumCents`.
- **PolicyCoverage** — cobertura específica dentro da apólice. Tem `coverageType` (collision, theft, fire, etc), `maxCoverageCents`, `deductibleCents`, `coveragePercentage`.
- **Claim** — sinistro. Tem `policy`, `policyCoverage`, `status` (open/under_review/approved/paid/rejected), `incidentDate`, `requestedAmountCents`, `payoutAmountCents`.
- **PremiumPayment** — pagamento mensal do prêmio. Tem `policy`, `referenceMonth`, `dueDate`, `amountCents`, `status` (pending/paid/overdue).

## Padrões obrigatórios

### PII e LGPD

**Nunca** expor `cpf`, `email` completo ou `phone` em respostas API ou logs — sempre mascarar.

- CPF: `***.***.***-89` (mostra só últimos 2 dígitos)
- Email: `j***@gmail.com` (primeiro caractere + domínio)
- Phone: `(11) ****-1234` (DDD + últimos 4 dígitos)

Helper: `PiiMaskerService.maskCpf(cpf)`, `.maskEmail(email)`, `.maskPhone(phone)`.

**Exemplo de endpoint correto:**

```typescript
// src/modules/policyholders/policyholders.controller.ts
@Get(':id')
async show(@Param('id') id: number) {
  const ph = await this.policyholdersRepo.findOne({ where: { id } });
  return {
    id: ph.id,
    name: ph.name,
    cpf: PiiMaskerService.maskCpf(ph.cpf),
    email: PiiMaskerService.maskEmail(ph.email),
    phone: PiiMaskerService.maskPhone(ph.phone),
  };
}
```

### Services

Em `src/modules/<domain>/services/<verb>.service.ts`. Sempre retornar `Result.success(data)` ou `Result.failure({ message, code })`. **Nunca** levantar exceções de domínio — apenas erros realmente excepcionais (DB down, etc).

**Exemplo correto:**

```typescript
@Injectable()
export class EvaluateEligibilityService {
  async call(claim: Claim): Promise<Result<Claim>> {
    if (!claim.policy.inEffect()) {
      return Result.failure({ message: 'Policy not in effect' });
    }
    return Result.success(claim);
  }
}
```

### Specs

- Cobrir caso feliz + pelo menos 2 casos de borda
- **Não testar implementação interna** (callbacks `@BeforeInsert`, métodos privados) — teste o comportamento
- Para entities, mockar relações em vez de usar DB real
- Para services, mockar repositórios via `getRepositoryToken`

### Valores monetários

Sempre em centavos (`number` Integer). Nunca `Float` no banco. Conversão para reais apenas na camada de apresentação:

```typescript
`R$ ${(cents / 100).toFixed(2)}`
```

### Datas e vigências

`Policy.inEffect(date?)` deve ser usado para validar se uma apólice pode aceitar claims. A regra é:

```
effectiveDate <= incidentDate <= expirationDate  AND  status === 'active'
```

### DTOs e validação

Toda entrada de controller passa por DTO com `class-validator`:

```typescript
export class CreateClaimDto {
  @IsInt() @IsNotEmpty()
  policyId: number;

  @IsDateString() @IsNotEmpty()
  incidentDate: string;

  @IsInt() @Min(1)
  requestedAmountCents: number;
}
```

## Vícios conhecidos (débito pago aos poucos)

Os seguintes pontos têm `FIXME(débito MVP)` no código:

1. `PoliciesController#show` expõe PII do policyholder sem máscara
2. `Claim` tem regra de negócio em `@BeforeInsert/@BeforeUpdate calculatePayoutAmount`
3. `PoliciesService.searchByFilters` — concatena strings em SQL raw, vulnerável a SQL injection
4. `Claim#status` sem state machine — string livre
5. Validações ausentes em `Claim`:
   - `incidentDate` não validado contra vigência da apólice
   - `coverageType` do claim não validado contra coverages da apólice
   - `requestedAmountCents` pode exceder `coverageAmountCents`
6. `EvaluateEligibilityService` mistura `Result` e `throw EligibilityError`
7. `PremiumPayment.isOverdue()` calculado inline em 3 controllers
8. `claim.entity.spec.ts` acoplado ao callback `@BeforeInsert`
9. `.env.example` com secrets em formato legível (deveria estar em cofre)
10. `policy.entity.spec.ts` sem casos de borda críticos
11. `ClaimsController` não tem método `index` para listar por policyholder (alvo da demo S4)

Quando trabalhar nesses arquivos, considere se o débito do ponto correspondente pode ser pago como parte da mudança — mas **não force**. Cada PR tem escopo limitado; refactor amplo deve ter PR próprio.

## Restrições absolutas

- Nunca expor PII sem máscara em logs ou respostas
- Nunca alterar migrations existentes — sempre gerar nova migration reversível
- Nunca commitar sem `npm test` verde
- Nunca usar `\`WHERE x = '${var}'\`` — sempre QueryBuilder com parâmetros nomeados (`.where('x = :x', { x: var })`)
- Sempre incluir teste para mudança em entity, service ou DTO

## Convenções de Git

- Branches: `feature/<descricao>`, `fix/<descricao>`, `refactor/<descricao>`
- Para o treinamento: `treinamento/<seu-nome>`
- Commits curtos, imperativos: "adiciona endpoint X", "corrige validação Y"
- PRs com descrição padronizada (a skill `/open-pr` ajuda com isso)

## Referências internas

- `notes/glossary.md` — termos do domínio insurtech
- `notes/decisions.md` — ADRs (decisões arquiteturais históricas)
- `notes/legacy.md` — contexto do MVP de 2020
