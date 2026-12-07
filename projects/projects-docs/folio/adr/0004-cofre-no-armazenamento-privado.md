# ADR 0004 — Cofre no armazenamento privado, com PIN e biometria

**Status:** Aceita, com lacunas de segurança · 2026-12-04 (atualizada em 2026-12-07)

## Contexto

O usuário quer esconder fotos. A primeira versão usava uma pasta oculta no armazenamento compartilhado, que qualquer gerenciador de arquivos enxerga.

## Decisão

- Arquivos na pasta privada do app (`getApplicationSupportDirectory()/vault`), com migração automática da pasta antiga.
- PIN de 4, 6 ou 8 dígitos, guardado como PBKDF2-HMAC-SHA256 (100 mil voltas) com sal, e biometria opcional.
- Espera crescente a partir do 5º erro (30 s até 1 h), salva em disco. A biometria não passa por essa espera.
- Tela com `FLAG_SECURE`, re-bloqueio após 10 s fora e miniaturas só em memória.

## Consequências

- Outros apps não leem os arquivos.
- **Sem criptografia:** com root ou acesso a um backup, as fotos são legíveis, e um PIN curto pode ser testado fora do app ([R-02, R-03](../DEBITOS-E-RISCOS.md)).
- Desinstalar o app apaga o Cofre; a interface avisa.
