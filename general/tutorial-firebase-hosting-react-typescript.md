# Tutorial atualizado — Publicar projeto React + TypeScript no Firebase Hosting

**Fluxo ajustado com as escolhas reais do `firebase init hosting`**

## Índice

- [1. Pré-requisitos](#1-pré-requisitos)
- [2. Comandos base](#2-comandos-base)
- [3. Entrar na pasta do projeto](#3-entrar-na-pasta-do-projeto)
- [4. Inicializar o Hosting](#4-inicializar-o-hosting)
- [5. O que escolher em cada pergunta do assistente](#5-o-que-escolher-em-cada-pergunta-do-assistente)
- [6. Sequência resumida completa](#6-sequência-resumida-completa)
- [7. Exemplo do fluxo já preenchido](#7-exemplo-do-fluxo-já-preenchido)
- [8. Publicação final](#8-publicação-final)
- [9. Dica rápida para erro comum](#9-dica-rápida-para-erro-comum)
- [10. Resumo prático](#10-resumo-prático)

---

> **Observação importante:** para projetos **React + TypeScript com Vite**, a pasta pública usada no Firebase Hosting é `dist`.  
> Se o projeto fosse **Create React App**, seria `build`.

## 1. Pré-requisitos

- Node.js instalado
- Firebase CLI instalada globalmente
- Projeto React + TypeScript funcionando localmente
- Conta autenticada no Firebase

## 2. Comandos base

```bash
node -v
npm -v
npm install -g firebase-tools
firebase login
```

## 3. Entrar na pasta do projeto

Exemplo:

```bash
cd C:\Users\SeuUsuario\caminho\do\projeto
```

## 4. Inicializar o Hosting

Execute:

```bash
firebase init hosting
```

## 5. O que escolher em cada pergunta do assistente

| Pergunta | Escolha | Observação |
|---|---|---|
| Are you ready to proceed? (Y/n) | Y | Pode digitar `Y` ou apenas pressionar Enter. |
| Please select an option | Use an existing project | Selecione o projeto Firebase que já existe. |
| Select a default Firebase project for this directory | Seu projeto | Exemplo visto: `porttemp`. |
| What do you want to use as your public directory? | `dist` | Para Vite. Em CRA seria `build`. |
| Configure as a single-page app (rewrite all urls to /index.html)? | Yes | Necessário para rotas do React. |
| Set up automatic builds and deploys with GitHub? | No | Só configure se quiser deploy automático via GitHub Actions. |
| File dist/index.html already exists. Overwrite? | No | Mantém o index gerado pelo seu build. |

## 6. Sequência resumida completa

```bash
npm install
npm run build
firebase init hosting
firebase deploy
```

## 7. Exemplo do fluxo já preenchido

```text
? Are you ready to proceed? Yes
? Please select an option: Use an existing project
? Select a default Firebase project for this directory: porttemp
? What do you want to use as your public directory? dist
? Configure as a single-page app (rewrite all urls to /index.html)? Yes
? Set up automatic builds and deploys with GitHub? No
? File dist/index.html already exists. Overwrite? No
```

## 8. Publicação final

Depois da configuração, gere a build e publique:

```bash
npm run build
firebase deploy
```

## 9. Dica rápida para erro comum

Se o site abrir mas as rotas internas falharem, revise se você marcou **Yes** na pergunta sobre **single-page app**.

## 10. Resumo prático

- React + TypeScript com Vite → use `dist`
- Single-page app → `Yes`
- GitHub automatic deploy → `No`
- Overwrite do `index.html` → `No`
- Publicação → `npm run build` e `firebase deploy`
