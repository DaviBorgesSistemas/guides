# ADR 0002 — Varredura por sistema de arquivos com `MANAGE_EXTERNAL_STORAGE`

**Status:** Aceita, a reavaliar · 2026-12-04 (registrada depois de implementada)

## Contexto

O app lista pastas e também move, copia, renomeia e apaga arquivos reais, inclusive os do WhatsApp. O motivo original da escolha não está registrado.

## Decisão

- `device_scanner.dart` percorre o armazenamento recursivamente.
- A permissão central é a de acesso a todos os arquivos.
- O MediaStore é avisado por um canal nativo próprio a cada alteração. O pacote `photo_manager` foi removido.
- O resultado da varredura fica só em memória.

## Consequências

- Controle total sobre os arquivos.
- A Google restringe essa permissão na Play Store ([R-04](../DEBITOS-E-RISCOS.md)).
- Cada abertura varre tudo ([R-05](../DEBITOS-E-RISCOS.md)).
- O caminho `/storage/emulated/0` é fixo ([R-13](../DEBITOS-E-RISCOS.md)).
- **Alternativa avaliada:** MediaStore com índice incremental. Reduz permissões e tempo de abertura, mas é um trabalho grande; se adotada, vira um ADR que substitui este.
