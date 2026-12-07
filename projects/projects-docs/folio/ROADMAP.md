# Folio — Roadmap

> Versão atual: `1.0.0+1`. Atualizado em 2026-12-07.
>
> Proposta montada a partir dos [débitos](DEBITOS-E-RISCOS.md) e da ordem sugerida na análise de 2026-12-04. A numeração das versões ainda não foi aprovada.

| Versão | Objetivo | Estado |
|---|---|---|
| v1.0 | Uso pessoal confiável | em andamento |
| v1.1 | Cofre criptografado | planejada |
| v1.2 | Publicável na Play Store | planejada |
| v2.0 | Biblioteca rápida e código sustentável | planejada |

```mermaid
flowchart LR
    A["v1.0<br/>segurança e aparelho"] --> B["v1.1<br/>criptografia"] --> C["v1.2<br/>loja"] --> D["v2.0<br/>MediaStore"]
```

## v1.0 — Uso pessoal confiável

- [ ] Trocar a keystore e tirar `key.properties` do git (R-01)
- [ ] Restringir o backup do Android (R-02)
- [ ] Conferir no aparelho (R-07)
- [ ] Resolver "Definir como" e "Bloquear" dentro da pasta (R-08)
- [ ] Corrigir os links quebrados no repositório (R-14)

**Pronta quando:** não houver segredo versionado e o roteiro do R-07 passar.

## v1.1 — Cofre criptografado

- [ ] Chave AES-256 no Android Keystore (R-03)
- [ ] Criptografia em blocos, para vídeos grandes
- [ ] Migração dos arquivos já guardados, testada em aparelho

**Pronta quando:** os arquivos do Cofre forem ilegíveis fora do app.

## v1.2 — Publicável na Play Store

- [ ] Decidir a permissão de acesso total e mover a Lixeira para a pasta privada (R-04)
- [ ] `LICENSE`, licença da fonte, contato na política e rótulo "Folio" (R-16)
- [ ] Secrets da keystore no CI

**Pronta quando:** um release assinado passar pela revisão da loja.

## v2.0 — Biblioteca rápida e código sustentável

- [ ] ADR e leitura pelo MediaStore com índice persistido (R-05)
- [ ] Favoritos por identificador estável (R-06)
- [ ] Injeção nas telas restantes (R-10) e divisão das telas grandes (R-12)
- [ ] Tema com `ThemeExtension` (R-11)

**Pronta quando:** a abertura não depender de varrer o aparelho inteiro.

## Sem versão definida

- Outros idiomas, paisagem e tablet (R-15)
