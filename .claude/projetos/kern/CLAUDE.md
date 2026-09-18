# Avaliação do Projeto — Kern

> Gerado por `/avaliar-projeto`. Reflete o estado do repositório em 2026-09-17.

## Stack

- React 19 + Vite 8, JavaScript puro (`.jsx`, sem TypeScript).
- ESLint configurado (flat config): `js.recommended` + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`. Sem Prettier.
- Sem router, sem lib de estado, sem lib de UI — dependências mínimas (`react`, `react-dom` só).

## Estrutura

- `src/` ainda é o boilerplate padrão do Vite: `App.jsx`, `App.css`, `main.jsx`, `index.css`, `assets/` (com um `hero.png` próprio, mas o resto — logos React/Vite, texto "Get started"/"Explore Vite" — ainda é o template de exemplo, não foi customizado).
- Não existem ainda as pastas `components/`, `pages/`, `hooks/`, `services/` que o `CLAUDE.md` da raiz prescreve — ele descreve a estrutura **alvo**, mas o código real ainda não chegou lá.

## Convenções observadas

- Function components com hooks (`useState`), sem classes — consistente com o `CLAUDE.md`.
- Um arquivo `.css` por componente (`App.jsx` + `App.css`) — consistente.
- Nenhum outro componente real existe ainda para confirmar o padrão de nomes de arquivo.

## Documentação existente

- `CLAUDE.md` (raiz): define stack (JS/JSX), estrutura de pastas por tipo, convenções de componentes, design system MD3, e regras gerais de engenharia/fluxo de trabalho.
- `docs/ARQUITETURA.md`: arquitetura **alvo** completa (Next.js/NestJS/Postgres) — é a visão de produto final, não do estado atual do front-end.
- `docs/STITCH-PROMPTS.md`: prompts de tela para regenerar o design no Google Stitch.
- `.claude/skills/avaliar-projeto/`: skill que gerou esta avaliação.

## Lacunas / divergências

- O `CLAUDE.md` descreve uma estrutura de pastas (`components/`, `pages/`, `hooks/`, `services/`) que ainda não existe no código — o app ainda é o boilerplate do `create-vite`, sem nenhuma tela do Stitch implementada.
- `App.jsx` ainda contém conteúdo de exemplo do template Vite (links para Vite/React/Discord), não uma tela real do produto (ex.: Login).
- Sem testes configurados.
- `.claude/agents/` existe mas está vazia — nenhum agente definido ainda.
