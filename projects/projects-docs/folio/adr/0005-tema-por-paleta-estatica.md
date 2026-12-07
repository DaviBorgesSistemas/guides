# ADR 0005 — Tema por paleta estática (`AppColors`)

**Status:** Aceita, a substituir · 2026-12-04 (registrada depois de implementada)

## Contexto

Há tema claro, escuro e do sistema, com um fundo desenhado por `CustomPaint`. As telas leem cores de uma classe própria, e não do `Theme`.

## Decisão

- `AppColors` expõe getters estáticos que dependem de um modo global.
- Na troca de tema, `app.dart` marca todos os elementos para reconstruir.

## Consequências

- Troca imediata, sem alterar cada tela.
- Frágil: um widget `const` ou um `CustomPaint` sem repintura mantém a cor antiga (já causou o fundo escuro no tema claro). Todo painter deve receber o modo e compará-lo no `shouldRepaint`.
- Evolução prevista: `ThemeExtension` ([R-11](../DEBITOS-E-RISCOS.md)).
