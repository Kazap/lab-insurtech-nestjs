---
name: review-changes
description: Revisão estruturada das próprias mudanças do branch atual antes de abrir PR. Analisa diff em 4 dimensões — rule-out-of-place, pii-not-masked, missing-test, convention. Use no fim do ciclo plan → execução → hooks → review.
disable-model-invocation: true
model: claude-sonnet-4-6
effort: high
allowed-tools: "Read Grep Glob Bash(git diff:*) Bash(git log:*) Bash(git branch:*) Bash(git rev-parse:*) Bash(git symbolic-ref:*)"
---

# Revisão das mudanças do branch atual

## Contexto

Branch atual:
!`git branch --show-current`

Branch base detectada (main ou master):
!`git rev-parse --verify main >/dev/null 2>&1 && echo "main" || (git rev-parse --verify master >/dev/null 2>&1 && echo "master") || echo "(nenhuma branch base encontrada — usando HEAD~1)"`

Diff em relação à branch base (resumo):
!`BASE=$(git rev-parse --verify main >/dev/null 2>&1 && echo "main" || (git rev-parse --verify master >/dev/null 2>&1 && echo "master") || echo "HEAD~1"); git diff "$BASE"...HEAD --stat`

Diff completo:
!`BASE=$(git rev-parse --verify main >/dev/null 2>&1 && echo "main" || (git rev-parse --verify master >/dev/null 2>&1 && echo "master") || echo "HEAD~1"); git diff "$BASE"...HEAD`

## Tarefa

Analise as mudanças deste branch em **4 dimensões**. Para cada dimensão, indique:

- ✓ se está OK
- ⚠ se há problema, com **arquivo:linha** e descrição curta

### 1. Regra fora do lugar

Verifique se há lógica de negócio em local errado, segundo as convenções do projeto (veja `CLAUDE.md`):

- Regra em callback `@BeforeInsert` / `@BeforeUpdate` → deveria estar em service
- Cálculo monetário no controller → deveria estar em service ou entity method
- Validação de invariante de domínio inline → deveria estar como DTO validator ou método de entity

### 2. PII não mascarada

Verifique se há exposição de dados pessoais sem `PiiMaskerService`:

- `cpf`, `email` ou `phone` retornado em response JSON sem máscara
- `cpf` ou `email` logado via `Logger`
- Retorno de entity completa do `policyholder` sem usar `@Exclude` ou serializer customizado

Convenções de mascaramento estão em `CLAUDE.md` seção "PII e LGPD".

### 3. Teste ausente

Verifique se há mudança em código sem teste correspondente:

- Novo método público sem `.spec.ts`
- Novo endpoint sem teste de controller
- Novo service sem spec
- Mudança em DTO sem teste de validação

**Importante:** specs **acoplados a callback** (como `claim.entity.spec.ts` atualmente) **não contam** como cobertura adequada — sinalize quando ver isso.

### 4. Convenção

Verifique se as mudanças seguem padrões do projeto:

- Services retornam `Result.success` / `Result.failure` consistentemente (não misturar com `throw`)
- Valores monetários em centavos (Integer), não Float
- Nomes em inglês para identificadores
- Comentários e TODOs em PT-BR
- Migrations não modificadas — apenas novas
- Sem string interpolation em queries SQL — sempre usar parâmetros tipados do QueryBuilder
- DTOs com `class-validator` decorators

## Formato de saída

Apresente em formato de tabela:

| Dimensão | Status | Detalhe |
|---|---|---|
| Regra fora do lugar | ✓ ou ⚠ | arquivo:linha — descrição |
| PII não mascarada | ✓ ou ⚠ | arquivo:linha — descrição |
| Teste ausente | ✓ ou ⚠ | arquivo:linha — descrição |
| Convenção | ✓ ou ⚠ | arquivo:linha — descrição |

Se tudo OK, finalize com: **Tudo limpo. Pronto para `/open-pr`.**

Se houver problemas, finalize com: **Há ajustes recomendados. Volte ao plan mode para corrigir antes de abrir PR.**
