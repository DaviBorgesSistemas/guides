# {{NOME}} — Arquitetura

> Atualizado em {{AAAA-MM-DD}}. Base: {{código no commit X, ou "proposta, ainda sem código"}}.

## 1. Visão em camadas

```mermaid
flowchart LR
    A["{{cliente}}"] --> B["{{serviço}}"] --> C[("{{dados}}")]
```

{{O que cada parte faz.}}

## 2. Decisões

| Tema | Escolha | Descartado | Por quê |
|---|---|---|---|
| {{tema}} | {{escolha}} | {{alternativa}} | {{motivo e custo}} |

## 3. Estrutura de pastas

{{Árvore com a responsabilidade de cada pasta.}}

## 4. Modelo de dados

| Entidade | Campos principais | Relações |
|---|---|---|
| {{entidade}} | {{campos}} | {{relações}} |

## 5. Fluxos de ponta a ponta

{{Os 1 a 3 fluxos que mais importam, com o que acontece quando falham.}}

## 6. Integrações externas

| Serviço | Para quê | Configuração necessária |
|---|---|---|
| {{serviço}} | {{uso}} | {{chaves e variáveis, sem os valores}} |

## 7. Segurança

{{Autenticação, autorização, dados sensíveis, validação de entrada.}}

## 8. Testes e entrega

{{O que é testado, como rodar, CI e publicação.}}
