# Folio — galeria local de fotos e vídeos

![Folio: sua galeria, organizada por pasta](assets/banner.svg)

| Ficha | |
|---|---|
| Estado | desenvolvimento |
| Atualizado em | 2026-12-10 |
| Plataforma | Android (`br.com.dcbsys.folio`, versão `1.0.0+1`), só pt-BR, só retrato |
| Stack | Flutter `3.35.7` (Dart `^3.9.2`), `get_it`, `ValueNotifier`, `shared_preferences`; sem backend |
| Código | [github.com/DaviBorgesSistemas/folio](https://github.com/DaviBorgesSistemas/folio) (público, ver [R-01](DEBITOS-E-RISCOS.md)); cópia local em `C:\Projetos\mine\folio` |

> **Fonte:** o código no commit `b9c6ff9` (40 commits), lido em 2026-12-07. O que é dedução está marcado como **(inferido)** e o que não foi conferido, como **(não verificado)**.

> ⚠️ **Antes de qualquer coisa:** as senhas de assinatura estão versionadas no repositório público. Ver [R-01](DEBITOS-E-RISCOS.md).

## 1. Visão

**Em uma frase:** ver, organizar, editar e esconder as fotos e vídeos do celular, pasta por pasta, sem que nada saia do aparelho.

```mermaid
flowchart LR
    A["📂 Ler o aparelho"] --> B["🗂️ Navegar por pasta"]
    B --> C["🖼️ Ver"]
    C --> D["✂️ Editar"]
    C --> E["📦 Organizar"]
    C --> F["🔒 Esconder no Cofre"]
    C --> G["🗑️ Excluir com volta"]
```

**Problema e público:** quem acumula fotos em várias pastas (câmera, WhatsApp, capturas) e quer arrumá-las num app sem conta, anúncio ou nuvem **(inferido)**.

**Princípios**

1. **Tudo local.** O app de produção não declara a permissão de internet.
2. **Nada é apagado ou movido sem pedido**, e o que se apaga tem volta (Lixeira).
3. **A foto original nunca é alterada** pelo editor.
4. **A interface recua para a foto aparecer.**

## 2. Escopo

| Funcionalidade | Situação | Observação |
|---|---|---|
| Pastas com mosaico, busca, ordenação e visão em lista | Entregue | |
| Todos os arquivos, agrupados por dia ou mês | Entregue | |
| Visualizador de foto e vídeo, zoom e slideshow | Entregue | |
| Editor: cortar, girar, filtros, ajustes, desenho e texto | Entregue | |
| Colagem (até 9 imagens) | Entregue | |
| Mover, copiar, renomear, compartilhar, PDF/impressão, "Abrir com" | Entregue | "Abrir com" sem conferência no aparelho ([R-07](DEBITOS-E-RISCOS.md)) |
| Novo álbum com importação | Entregue | |
| Favoritos | Entregue | Presos ao caminho do arquivo ([R-06](DEBITOS-E-RISCOS.md)) |
| Lixeira com restauração | Entregue | Apaga sozinha após 30 dias |
| Cofre com PIN e biometria | Entregue | Sem criptografia ([R-03](DEBITOS-E-RISCOS.md)) |
| Tema claro, escuro ou do sistema | Entregue | |
| "Definir como" e "Bloquear" de dentro de uma pasta | Só no menu | Mostram "ainda não está disponível" ([R-08](DEBITOS-E-RISCOS.md)) |
| Publicação na Play Store | Depois | Ver [ROADMAP.md](ROADMAP.md) |
| Outros idiomas, paisagem e tablet | Depois | |
| iOS | Fora | O repositório não tem projeto iOS |
| Conta, nuvem, anúncios, telemetria | Fora | Contraria o princípio 1 |

## 3. Telas e fluxos

| Tela | O que se faz nela |
|---|---|
| Splash | Abre o app; depois do primeiro uso, já lê o aparelho |
| Boas-vindas | Entender o app e permitir o acesso |
| Permissão | Ir aos ajustes do Android e saber por que o acesso é pedido |
| Leitura | Acompanhar a contagem por pasta |
| Pastas (inicial) | Abrir pasta, buscar, ordenar, criar álbum, ir para Lixeira, Cofre e Definições |
| Todos os arquivos | Ver tudo por data e selecionar vários |
| Dentro da pasta | Selecionar, compartilhar, favoritar, excluir, copiar, mover, renomear, colagem |
| Visualizador | Girar, favoritar, ver informações, bloquear, excluir, editar, slideshow |
| Editor | Cinco abas: Cortar, Filtros, Ajustes, Desenhar, Texto |
| Lixeira | Restaurar ou excluir para sempre |
| Cofre | Criar PIN, desbloquear, ver e devolver arquivos |
| Definições | Tema, vídeo automático, mídia do WhatsApp, usar Lixeira, enviar registro de erros |

**Fluxo principal**

```mermaid
flowchart TD
    S(["Splash"]) --> Q{"Primeiro acesso?"}
    Q -- sim --> W["Boas-vindas"] --> P["Permissão"] --> L["Leitura"] --> H
    Q -- não --> H["Pastas"]
    H --> F["Dentro da pasta"] --> V["Visualizador"] --> E["Editor"]
    H --> T["Todos os arquivos"] --> V
    H --> LX["Lixeira"]
    H --> PIN["PIN ou biometria"] --> CF["Cofre"]
    H --> CFG["Definições"]
```

## 4. Regras de negócio

1. **Mídia aceita**, pela extensão: `jpg jpeg png gif webp bmp heic heif` e `mp4 mkv mov avi webm 3gp m4v mpeg mpg`.
2. **A leitura ignora** pastas ocultas (nome com `.`) e a pasta `Android` da raiz.
3. **WhatsApp só entra** com a opção ligada (desligada por padrão), e sem stickers, fotos de perfil, avatares, papéis de parede, backups, bancos e status.
4. **Excluir:** com "Mover para a Lixeira" ligado (padrão), o arquivo pode ser restaurado.
5. **Lixeira:** itens com mais de **30 dias** são apagados ao abrir o app.
6. **Restaurar** devolve ao local de origem; se o nome estiver ocupado, acrescenta `(1)`, `(2)`. Arquivo sem origem conhecida vai para `Pictures/Recuperados`.
7. **Mover e copiar** nunca sobrescrevem, e a origem só é apagada depois de conferir o tamanho da cópia.
8. **Nome de arquivo ou álbum:** não vazio, sem `/` ou `\`, diferente de `.` e `..`, até 255 bytes.
9. **Novo álbum** é uma pasta em `Pictures/`.
10. **PIN do Cofre:** 4, 6 ou 8 dígitos. Não há recuperação, e desinstalar o app apaga o Cofre.
11. **Erros de PIN:** os 4 primeiros não geram espera; o 5º espera 30 s, dobrando a cada erro, até 1 h. Reiniciar o app não zera.
12. **O Cofre fecha** depois de 10 s com o app em segundo plano e bloqueia captura de tela.
13. **O registro de erros** (`folio.log`, até 256 KB) tira caminhos de arquivo e só sai do aparelho se o usuário compartilhar.

## 5. Dados e arquitetura

Não há servidor nem banco. As mídias são os próprios arquivos do aparelho; favoritos, definições e o hash do PIN ficam em `shared_preferences`; a Lixeira e o Cofre são pastas com um índice JSON. Detalhes em [ARQUITETURA.md](ARQUITETURA.md).

## 6. Identidade visual

Material 3 escuro com camadas de **vidro fosco** sobre três brilhos suaves (violeta, rosa e verde-água): calmo, para a foto ser o destaque. No protótipo: cartões com fio de 1 px e sombras em camadas, raios menores, controles ativos em tinta (texto invertido) em vez de cor, rótulos em caixa-alta e números em fonte mono, com animações de entrada, sheets em mola e painel lateral de atalhos em telas largas. Existe tema claro. Fonte única: **Plus Jakarta Sans**. Fonte da verdade das cores: `lib/core/theme/app_colors.dart`.

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `bg` | `#121318` | `#E6E5F2` | fundo |
| `surface` | `#1E1F25` | `#FFFFFF` | superfícies |
| `text` / `muted` | `#E3E1E9` / `#C5C5D0` | `#1B1B21` / `#5B5C69` | texto |
| `accent` | `#BFC2FF` | `#4F55C7` | único acento |
| `danger` | `#FFB4AB` | `#BA1A1A` | excluir e descartar |

**Marca:** uma pilha de três fotos em leque, a da frente com sol coral e montanhas violeta: é uma galeria ([icon.svg](assets/icon.svg), [icon.png](assets/icon.png)). Prompts de tela em [STITCH-PROMPTS.md](STITCH-PROMPTS.md).

## 7. Como rodar ou visualizar

**Protótipo:** abra [prototipo/folio.html](prototipo/folio.html) no navegador (com `#pastas` no fim do endereço pula o onboarding).

**App:** precisa do Flutter e de um aparelho ou emulador Android.

```bash
flutter pub get
flutter run
```

Atalhos em `rps.yaml`: `run`, `apk`, `apk:split`, `test`, `analyze`, `format`, `icons`, `splash`. Para o release, ver [ASSINATURA-RELEASE.md](ASSINATURA-RELEASE.md).

Conferido em 2026-12-07: `flutter analyze` sem problemas e 166 testes aprovados em `flutter test`. Testes de integração, build de APK e execução em aparelho **não** foram conferidos.

> ⚠️ `flutter test integration_test` **desinstala o app** no final e apaga PIN, preferências e Cofre. Use só emulador ou aparelho de teste.

## 8. Roteiro

As versões estão no [ROADMAP.md](ROADMAP.md).

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Segurança | R-01, R-02 | Senhas trocadas e fora do git; backup do Android sem o Cofre |
| 2. Conferir no aparelho | R-07 | Roteiro executado e falhas registradas |
| 3. Cofre de verdade | R-03 | Arquivos ilegíveis sem a chave |
| 4. Publicável | R-04, R-16 | Permissão justificada, licença e política preenchidas |

## 9. Pontos em aberto

- [ ] **O app está em uso no dia a dia ou vai ser publicado?** O código está funcional e o `ORDEM-PROJETOS.md` o dá como concluído, mas não há publicação. Se já é uso real, o estado passa a `lancado`.
- [ ] Publicar na Play Store? A permissão de acesso a todos os arquivos exige justificativa à Google.
- [ ] Qual licença usar?
- [ ] Qual e-mail de contato na [política de privacidade](POLITICA-DE-PRIVACIDADE.md)?
- [ ] Apagar a pasta `docs/` do repositório do app, agora que a documentação mora aqui? ([R-14](DEBITOS-E-RISCOS.md))

## 10. Arquivos e fontes

| Arquivo | Conteúdo |
|---|---|
| [ARQUITETURA.md](ARQUITETURA.md) | Camadas, decisões, dados, fluxos, segurança, testes e entrega |
| [ROADMAP.md](ROADMAP.md) | Próximas versões |
| [DEBITOS-E-RISCOS.md](DEBITOS-E-RISCOS.md) | Achados no código, com severidade e correção |
| [adr/](adr/) | Cinco decisões de arquitetura |
| [ASSINATURA-RELEASE.md](ASSINATURA-RELEASE.md) | Como assinar o release |
| [POLITICA-DE-PRIVACIDADE.md](POLITICA-DE-PRIVACIDADE.md) | Rascunho da política |
| [LICENCAS-DEPENDENCIAS.md](LICENCAS-DEPENDENCIAS.md) | Licenças das dependências |
| [STITCH-PROMPTS.md](STITCH-PROMPTS.md) | Design system e prompts de tela |
| [prototipo/folio.html](prototipo/folio.html) | Protótipo navegável |
| [assets/](assets/) | Banner e ícone |
| [design/design-system.html](design/design-system.html) e [design/storybook.html](design/storybook.html) | Design system (cores, fontes, formas) e catálogo de componentes, gerados de [design/design.json](design/design.json) com `node scripts/gtw proto projeto <pasta>` |

No repositório do app ficam `README.md`, `CHANGELOG.md` e `CONTRIBUTING.md`. Em `docs/` de lá continuam, sem cópia aqui: os tutoriais (`guia-folio-flutter.md`, `guia-passo-a-passo.md`, `guia-tela-lendo-seu-celular.md`), o `Folio.fig`, as telas exportadas do Stitch e as evidências da análise de 2026-12-04.
