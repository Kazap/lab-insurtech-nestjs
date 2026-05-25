# lab-insurtech-nestjs — SafeCover (NestJS)

Aplicação **NestJS 11 + Node.js 22** fictícia de uma insurtech brasileira, criada para o **Treinamento Kazap de Codificação Assistida por IA com Claude Code** — sessões 4 em diante.

## Cenário

SafeCover é uma insurtech brasileira fictícia, fundada em 2020 como MVP em Express + Sequelize. Modernizada para NestJS 11 em 2025 — mas com débito de código herdado do MVP. Domínio: seguros auto, residencial e vida para pessoas físicas.

Não é cliente real. Não é código de produção. **Use apenas para o treinamento.**

## Pré-requisitos

### Sistema operacional

- **macOS** (Intel ou Apple Silicon)
- **Linux** (Ubuntu 22.04+, Debian 12+, Fedora 39+ ou equivalente)
- **Windows** via **WSL2** (Ubuntu recomendado dentro do WSL)

### Software obrigatório

- **Node.js 22 LTS** (recomendado via `nvm`, `fnm` ou `mise`)
- **npm 10+** (vem com Node 22)
- **Git 2.30+**
- **Bash 3.2+** (macOS) ou **Bash 4+** (Linux/WSL)
- **build tools** para compilar `sqlite3` nativo (na maioria dos casos já está disponível):
  - macOS: `xcode-select --install`
  - Ubuntu/Debian: `sudo apt install build-essential python3`
- **Claude Code** v2.1.145+ ([instalação](https://docs.claude.com/en/docs/claude-code))

### Opcional (melhora a experiência dos hooks)

- **python3** (geralmente já vem)
- **jq** (instalável com `brew install jq` ou `apt install jq`)
- **ripgrep (rg)** (instalável com `brew install ripgrep` ou `apt install ripgrep`)

## Setup

```bash
git clone <repo-url> lab-insurtech-nestjs
cd lab-insurtech-nestjs
bin/setup
# ou: node bin/setup
```

O script `bin/setup` faz:

1. Verifica Node 22+
2. `npm install`
3. `npm run db:reset` (migrate + seeds)
4. `npm test`

**Boot time esperado:** ~60-90s no primeiro setup, ~10s nos subsequentes.

## Estrutura

```
lab-insurtech-nestjs/
├── package.json
├── tsconfig.json
├── nest-cli.json
├── CLAUDE.md                          ← contexto principal para Claude Code
├── README.md
├── .env.example
├── eslint.config.js, .prettierrc
├── .claude/
│   ├── settings.json                  ← 4 hooks configurados
│   ├── hooks/
│   │   ├── inject-context.sh
│   │   ├── validate-bash.sh
│   │   └── secret-scan.sh
│   └── skills/
│       ├── review-changes/SKILL.md
│       └── open-pr/SKILL.md
├── bin/
│   └── setup
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/                        ← Result, PiiMasker, filters
│   ├── database/
│   │   ├── typeorm.config.ts
│   │   ├── data-source.ts
│   │   ├── migrations/
│   │   └── seeds/run-seeds.ts
│   └── modules/
│       ├── policyholders/             ← entity, controller, module + spec
│       ├── policies/                  ← + service (com SQL injection)
│       ├── policy-coverages/          ← + controller NÃO implementado (hands-on A)
│       ├── claims/                    ← + EvaluateEligibility service
│       └── premium-payments/          ← + CalculateNextDueDate service
├── test/
│   └── jest-e2e.json
└── notes/
    ├── glossary.md
    ├── decisions.md
    └── legacy.md
```

## Comandos úteis

```bash
# Inicia Claude Code no projeto
claude

# Roda testes
npm test
npm test -- --watch

# Roda servidor (porta 3000)
npm run start:dev

# Build de produção
npm run build && npm run start:prod

# Reset banco + seeds
npm run db:reset

# Lint
npm run lint
npm run lint:fix
```

## Vícios pedagógicos plantados

Este lab tem **11 vícios** intencionais espalhados pelo código. Eles existem como gancho pedagógico para as sessões 4-8 do treinamento. Os principais:

| # | Vício | Local | Sessão alvo |
|---|---|---|---|
| 1 | PII exposta sem máscara | `policies.controller.ts#show` | S4 (demo) |
| 2 | Regra em callback @BeforeInsert | `claim.entity.ts calculatePayoutAmount` | S4 (hands-on C) |
| 3 | SQL injection | `policies.service.ts searchByFilters` | S8 (segurança) |
| 4 | Status sem state machine | `claim.entity.ts status` | S6 (refactor) |
| 5 | Validações ausentes (vigência, cobertura) | `Claim` + `CreateClaimDto` | S4 (hands-on B) |
| 6 | Service inconsistente (Result + throw) | `evaluate-eligibility.service.ts` | S6 (refactor) |
| 7 | `isOverdue` inline em 3 controllers | `PremiumPayment.isOverdue` | S6 (refactor) |
| 8 | Spec acoplado a callback | `claim.entity.spec.ts` | S4 (demo) |
| 9 | Secrets em `.env` legível | `.env.example` | S8 (segurança) |
| 10 | Specs sem caso de borda | `policy.entity.spec.ts` | S4 (demo) |
| 11 | Endpoint não implementado | `claims.controller.ts` (index ausente) | S4 (demo) |

Documentação completa em `CLAUDE.md`.

## Convenções

Veja `CLAUDE.md` para padrões obrigatórios:

- Mascaramento de PII (`PiiMaskerService`)
- Services retornando `Result`
- Valores monetários em centavos
- Specs cobrindo casos de borda
- DTOs com `class-validator`

## Para o treinamento

- **Sessão 4** (Workflow de Implementação): demo + hands-on
- **Sessão 5** (MCP): conectar Claude a serviços externos
- **Sessão 6** (Refactor): pagar débito técnico
- **Sessão 7** (Plugins): plugins oficiais e custom
- **Sessão 8** (Segurança): LGPD, secrets, auditoria

Cada sessão evolui o projeto. Os vícios diminuem aula a aula.
