# Anagennisi — app da comunidade da igreja

![Anagennisi: app da comunidade da igreja](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | ideia |
| Atualizado em | 2026-12-10 |
| Plataforma | App mobile (framework não decidido) |
| Stack | Não definida. O Google Stitch gera só a aparência (HTML e Tailwind estático) |
| Código | protótipo HTML navegável em [prototipo/anagennisi.html](prototipo/anagennisi.html) (sem código de produção) |

> **Fonte:** o [STITCH-PROMPTS.md](STITCH-PROMPTS.md), gerado pela skill `/gerar-prompt-stitch`. É um pacote de prompts que redesenha (2018 para 2026) e expande o app de uma comunidade de igreja. **As telas geradas no Stitch (25 PNG) estão em [design/telas/](design/telas/); não há código de produção.** A pasta se chama `anagennesi` (kebab-case), mas os prompts e a [ORDEM-PROJETOS.md](../../ORDEM-PROJETOS.md) usam `Anagennisi`; este documento segue a grafia dos prompts. A triagem da seção 2 é **proposta**.

## 1. Visão

**Em uma frase:** o membro da comunidade vê eventos e horários, pede oração, doa, participa de grupos pequenos, ouve sermões e lê o devocional do dia.

**Problema e público:** existe um protótipo de 2018 em Material Design clássico (AppBar teal escura, drawer teal, botões roxos, Roboto), com várias telas só com o cabeçalho desenhado. O público é o membro de uma comunidade de igreja, num app "caloroso e cotidiano". A identidade e o conteúdo reais da igreja não estão definidos.

**Princípios** (do Prompt Mestre)

1. **Calmo e arejado**, como um app de bem-estar e comunidade; nada corporativo, clínico ou gamificado.
2. **Uma ação por vez:** reação mínima ("Amen", "Praying"), sem barra pesada de curtir, comentar e compartilhar.
3. **O campus do membro personaliza tudo:** Schedule e Events seguem a congregação escolhida.

## 2. Escopo

Triagem **proposta**: o material não separa MVP nem fases.

| Funcionalidade | Triagem | Observação |
|---|---|---|
| Home com devocional ou próximo evento, e navegação de 5 abas | essencial | Home, Events, Groups, Give, Profile |
| Eventos com RSVP e Schedule de horários recorrentes | essencial | Filtro por campus |
| Pedido de oração (meus pedidos e mural) | essencial | "I'm praying" com contador |
| Login, cadastro e perfil | essencial | |
| Doações (única ou recorrente, por fundo) | depois | Exige provedor de pagamento (cartão e PIX citados) |
| Grupos pequenos e depoimentos | depois | Chat em tempo real é a parte cara |
| Registrations e pagamento de evento | depois | Status: confirmado, lista de espera e pendente |
| Sermões (ao vivo, vídeo e áudio) com notas | depois | Streaming fora do escopo do Stitch |
| Devocional diário e Bíblia com planos de leitura | depois | Versículos em serifa |
| Check-in por QR Code | depois | Ingresso para o membro, leitor para o voluntário |
| Notificações push e feed comunitário | depois | |

**MVP:** home, eventos, schedule, pedido de oração, login e perfil. **Pronto quando** um membro escolhe a congregação, vê os eventos e horários dela e faz um pedido de oração.

## 3. Telas e fluxos

18 prompts: o Prompt Mestre (seção 0) e 17 telas (1 a 17, mais a 9.1).

| Parte | Telas |
|---|---|
| Modernização (2018 completas) | Home e navegação, Eventos, Doações, Pedido de Oração, Perfil, Login e Cadastro |
| Preenchimento (2018 vazias) | Grupos (Group Meetings), Depoimentos, Schedule, Bíblia, Registrations, Pagamento de evento e Congregations (multi-campus; "Settings" no protótipo antigo) |
| Expansão 2026 | Sermões, Devocional diário, Notificações, Check-in por QR, Chat do grupo e Feed comunitário |

Os prompts descrevem cada tela por extenso; o resumo por tela está no [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

**Fluxo principal**

```mermaid
flowchart LR
    A["Login"] --> B["Escolher congregação"] --> C["Home: devocional ou próximo evento"]
    C --> D["Eventos: RSVP"] --> E["Registrations: ingresso com QR"] --> F["Check-in"]
    C --> G["Pedido de oração"] --> H["Mural: Praying"]
    C --> I["Grupos"] --> J["Chat do grupo"]
```

## 4. Regras de negócio

O material não define regras. Hipóteses a confirmar (inferido dos prompts):

1. A congregação escolhida filtra Schedule e Events.
2. O pedido de oração é privado por padrão e só aparece no mural se o membro compartilhar.
3. O QR de ingresso é único por inscrição.
4. A sequência do devocional conta dias seguidos marcados como lido.

## 5. Dados e arquitetura

Não há stack, backend nem modelo de dados. O Stitch gera só a aparência. Ficam para implementar à parte: streaming de áudio e vídeo ao vivo (sermões), scanner e geração de QR (check-in), chat em tempo real (grupos), processamento de pagamentos (doações e eventos) e notificações push. Para passar a `especificado` falta a `ARQUITETURA.md`.

## 6. Identidade visual

**Estilo do Prompt Mestre:** claro, calmo e arejado, com fundos off-white quentes (`#FAF9F6` e `#F5F3EF`), cards de 20 a 24 px de raio, ícones de contorno fino, botões em pílula e verde-sálvia como destaque, com terracota ou dourado só em badges "new" e "live" e na sequência do devocional. O roxo antigo foi eliminado.

![O logo do Anagennisi](assets/logo.svg)

**Logo (proposta):** um broto de duas folhas num quadrado verde-sálvia, com um pequeno sol terracota. *Anagennisi* vem do grego para "renascimento", e o broto lembra a renovação do app e da comunidade; o verde-sálvia faz alusão ao teal e à pomba originais. Arquivos: [logo.svg](assets/logo.svg) (ícone), [mark.svg](assets/mark.svg) (só o símbolo) e [banner.svg](assets/banner.svg).

| Papel | Valor |
|---|---|
| Fundo | `#FAF9F6` e `#F5F3EF` (do prompt) |
| Destaque, verde-sálvia | `#6F8F78` (proposta; o prompt não dá o hex) |
| Texto | `#33463B` (proposta) |
| Terracota | `#C77D55` (proposta) |
| Tipografia | Inter ou Poppins; versículos em serifa |

Os hex marcados como proposta são meus; o prompt descreve as cores só em palavras.

## 7. Como rodar ou visualizar

Abrir [prototipo/anagennisi.html](prototipo/anagennisi.html) no navegador (arquivo único, sem build; dados fictícios salvos em `localStorage`, chave `anagennisi.v1`). Em telas largas aparece a moldura de celular com atalhos por hash (`#home`, `#devotional`, `#events`, `#reset` para reiniciar a demo). Para gerar as telas no Stitch: colar o Prompt Mestre (seção 0) no Google Stitch e depois um prompt de tela por vez, no mesmo projeto. O resultado é HTML e Tailwind estáticos.

## 8. Roteiro

Sem roteiro no material. Proposta mínima:

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Telas | As 25 telas geradas no Stitch (em [design/telas/](design/telas/)) | Telas navegáveis |
| 2. Definição | Stack, backend e modelo de dados em `ARQUITETURA.md` | Estado `especificado` |
| 3. MVP | Home, eventos, schedule, oração, login e perfil | Seção 2 cumprida |

## 9. Pontos em aberto

- [ ] Revisar a triagem da seção 2.
- [ ] **Grafia:** pasta `anagennesi`, nome `Anagennisi`; decidir a grafia final do nome.
- [ ] Aprovar o logo e os hex propostos; falta a identidade real da igreja.
- [ ] Os insumos citados não estão aqui: `projects/xyz/*.png` (protótipo de 2018) e `.claude/estilo-referencia/`.
- [ ] Referências cruzadas erradas nos prompts: a seção 10 liga o QR à "seção 13" (é a 15), a 7 liga o chat à "12" (é a 16) e a 2 liga o filtro de campus à "8" (é a 11).
- [ ] O Prompt Mestre não cita a Bíblia (seção 9.1) entre as telas cobertas.
- [ ] Emojis ou ícones nas reações e na sequência do devocional: decidir.
- [ ] Framework, backend, autenticação, provedor de pagamento e idiomas (os prompts estão em inglês, mas citam PIX, o que sugere público brasileiro, inferido).
- [ ] Sem wireframes, fluxos ponta a ponta nem critérios de aceitação.

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Prompt Mestre (sistema visual) e um prompt em inglês por tela, com texto explicativo em português |
| [STITCH-PROMPTS-V2.md](STITCH-PROMPTS-V2.md) | Prompts reconstruídos a partir das 25 telas de [design/telas/](design/telas/) (os originais foram perdidos) |
| [assets/](assets/) | Logo, símbolo e banner |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |
