# ADR 0001 — Estrutura por feature, `get_it` e `ValueNotifier`

**Status:** Aceita · 2026-12-04 (registrada depois de implementada)

## Contexto

App pequeno, feito por uma pessoa, que precisa de um código fácil de achar sem um framework de estado pesado. O motivo original da escolha não está registrado.

## Decisão

- `lib/features/<feature>/` com `data/`, `domain/` e `presentation/` onde a feature precisa.
- `lib/core/` para o transversal e `lib/shared/` para o reutilizado.
- Dependências registradas em `lib/core/di/service_locator.dart` com `get_it`.
- Estado com `ValueNotifier` e controllers escritos à mão.

## Consequências

- Fácil de navegar e sem dependência de framework de estado.
- As camadas são parciais: `domain/` é fino e telas chamam `data/` e `getIt` direto ([R-10](../DEBITOS-E-RISCOS.md)).
