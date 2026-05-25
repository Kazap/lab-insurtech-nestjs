# Decisões arquiteturais (ADRs)

Registro de decisões técnicas tomadas no projeto SafeCover (versão NestJS), em ordem cronológica.

---

## ADR-001 — Valores monetários em centavos (Integer)

**Data:** 2020-06 (MVP)
**Status:** Aceito, mantido

**Contexto:** O projeto começou usando `decimal(10, 2)` para valores monetários. Encontramos problemas de arredondamento em cálculos de coparticipação (`Math.round(100.00 * 0.05 * 100) / 100` divergia entre Node e Postgres).

**Decisão:** Todos os valores monetários são armazenados em **centavos** (Integer). Conversão para reais (`number` ou string formatada) acontece **apenas** na camada de apresentação.

**Consequências:**
- Cálculos exatos, sem arredondamento.
- Atributos com sufixo `Cents` (`coverageAmountCents`, `monthlyPremiumCents`).
- Camada de apresentação precisa formatar: `` `R$ ${(cents / 100).toFixed(2)}` ``.

---

## ADR-002 — Services retornando Result

**Data:** 2022-03
**Status:** Aceito, mas execução inconsistente (ver vício #6)

**Contexto:** Em 2022, o time decidiu padronizar lógica de negócio em services. Discussão: throw vs Result monad?

**Decisão:** Services ficam em `src/modules/<domain>/services/<verb>.service.ts` e retornam `Result.success(data)` ou `Result.failure({ message, code })`. **Não** levantar exceções de domínio.

**Consequências:**
- Erros são tratáveis no caller via `if (result.isSuccess)`.
- Stack traces ficam reservadas para erros realmente excepcionais.
- **Problema:** alguns services ainda misturam Result com `throw`. `EvaluateEligibilityService` é o caso mais conhecido. Refactor pendente.

---

## ADR-003 — NestJS API-only (sem SSR, sem GraphQL inicial)

**Data:** 2023-01
**Status:** Aceito

**Contexto:** Frontend mobile e web são apps separados. Não precisamos de SSR ou GraphQL na primeira fase.

**Decisão:** API REST tradicional via `@Controller` + `@Get`/`@Post`. Sem cookies — autenticação via JWT (a ser implementada na S7).

**Consequências:**
- Boot mais rápido.
- Menos middleware no stack.
- Estrutura clara: módulos por domínio.

---

## ADR-004 — Migração para NestJS 11 + Node 22 LTS

**Data:** 2025-09
**Status:** Aceito, concluído em 2025-12

**Contexto:** Express puro + Sequelize estavam difíceis de evoluir. Decisão de pular Fastify direto e ir para NestJS — o time pequeno se beneficia da opinião do framework (módulos, providers, DTOs com decorators).

**Decisão:** Migrar de Express/Sequelize para NestJS 11 + TypeORM 0.3, em Node 22 LTS.

**Consequências:**
- Estrutura clara de módulos.
- DTOs com `class-validator` substituem validações manuais.
- TypeORM substitui Sequelize (queries menos verbosas, mas migração foi trabalhosa).
- Débito do MVP **continua** — modernizar a stack não pagou as dívidas de design.

---

## ADR-005 — SQLite em local, Postgres em produção

**Data:** 2026-01
**Status:** Em vigor

**Contexto:** Setup de Postgres local era a maior fricção para novos devs no time.

**Decisão:** Para desenvolvimento local e testes, usar SQLite 3 (file-based, zero config). Produção (fictícia para o treinamento) usa Postgres 15.

**Consequências:**
- Onboarding novo dev: `bin/setup` em <90s.
- Migrations precisam ser portáveis (sem features específicas de Postgres como JSONB, GIN indexes).
- Trade-off aceito: o lab é treinamento, não simulamos diferenças de produção.

---

## Pendências de decisão

- **State machine para `Claim.status`** — discussão em aberto. Candidatos: `xstate`, lib custom, ou enum com transições validadas em service. Issue #42.
- **Idempotência em POST `/claims`** — atualmente não há. Sinistro duplicado é possível. Issue #51.
- **Estratégia de auditoria** — quando claim muda de status, deveria gerar evento auditável? Issue #58.
