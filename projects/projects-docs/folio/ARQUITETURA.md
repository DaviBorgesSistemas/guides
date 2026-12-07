# Folio — Arquitetura

> Atualizado em 2026-12-07. Base: código no commit `b9c6ff9`. Visão de produto na [DOCUMENTACAO.md](DOCUMENTACAO.md).

## 1. Visão em camadas

App Flutter sem backend e sem rede, organizado por feature.

```mermaid
flowchart TD
    UI["presentation<br/>telas e widgets"] --> C["controllers<br/>ValueNotifier"]
    C --> UC["domain<br/>casos de uso e contratos"]
    DATA["data<br/>repositórios e scanner"] -- implementa --> UC
    UI -. "desvio: acesso direto (R-10)" .-> DATA
    DATA --> FS[("Arquivos do aparelho")]
    DATA --> SP[("shared_preferences")]
    DATA --> N["canais nativos Kotlin"]
```

`domain/` é fino, e parte das telas chama `data/` e `getIt` direto.

| Canal nativo | Para quê |
|---|---|
| `br.com.dcbsys.folio/secure` | Liga e desliga `FLAG_SECURE` (Cofre) |
| `br.com.dcbsys.folio/media` | Avisa o MediaStore de arquivos movidos, criados ou apagados |
| `br.com.dcbsys.folio/open` | "Abrir com", por `FileProvider`, só leitura |

## 2. Decisões

| Tema | Escolha | Descartado | Por quê |
|---|---|---|---|
| Organização e estado | Por feature, `get_it`, `ValueNotifier` | Framework de estado | App pequeno, um autor ([ADR 0001](adr/0001-estrutura-por-feature-e-get-it.md)) |
| Leitura de mídia | Sistema de arquivos com acesso total | MediaStore | Mover e renomear arquivos reais ([ADR 0002](adr/0002-varredura-por-sistema-de-arquivos.md)) |
| Exclusão | Lixeira própria | Lixeira do sistema | Restaurar qualquer arquivo ([ADR 0003](adr/0003-lixeira-propria.md)) |
| Cofre | Armazenamento privado e PIN | Pasta oculta | Outros apps não enxergam ([ADR 0004](adr/0004-cofre-no-armazenamento-privado.md)) |
| Tema | Paleta estática `AppColors` | `ThemeExtension` | Troca de tema sem alterar telas ([ADR 0005](adr/0005-tema-por-paleta-estatica.md)) |

### Dependências principais

| Pacote | Uso |
|---|---|
| `get_it` | Injeção de dependências (`lib/core/di/service_locator.dart`) |
| `shared_preferences` | Preferências, favoritos, hash do PIN |
| `permission_handler` | Acesso a todos os arquivos |
| `video_player`, `video_thumbnail` | Vídeo e miniatura de vídeo |
| `image` (fixo em `4.8.0`) | Codificar miniaturas em JPEG; a `4.11` não compila com o `archive` do lock |
| `local_auth`, `crypto` | Biometria e PBKDF2 |
| `path_provider` | Pasta privada do app |
| `share_plus`, `printing`, `pdf` | Compartilhar, PDF e impressão |
| `flutter_svg` | Ícones |

## 3. Estrutura de pastas

```
lib/
├── main.dart, app.dart   inicialização, MaterialApp e troca de tema
├── core/                 tema, DI, navegação, log local, canais nativos, utilitários
├── shared/               miniaturas (media/) e widgets de vidro, diálogos e avisos
└── features/
    ├── splash, welcome, onboarding, permission   primeira execução
    ├── read_device       varredura do aparelho
    ├── folders           tela inicial e seu controller
    ├── folder_images     pasta, todos os arquivos, importação, colagem, operações de arquivo
    ├── viewer, editor    ver e editar
    ├── favorites, trash, vault
    └── settings
test/                     22 arquivos de teste
integration_test/         app_test.dart, em Android real ou emulador
android/                  manifest, Gradle e MainActivity.kt
```

Cada feature tem `data/`, `domain/` e `presentation/` quando precisa.

## 4. Modelo de dados

| Dado | Onde | Forma |
|---|---|---|
| Fotos e vídeos | Armazenamento compartilhado | Os próprios arquivos |
| Lista de pastas | Memória | Refeita pela varredura |
| Favoritos | `shared_preferences` (`favorite_paths`) | Lista de caminhos |
| Definições | `shared_preferences` (`settings_*`) | Tema, vídeo automático, WhatsApp, usar Lixeira |
| PIN | `shared_preferences` (`vault_pin_*`) | Hash PBKDF2, sal, voltas, tamanho, erros, fim da espera |
| Lixeira | `/storage/emulated/0/.FolioTrash` | Arquivos + `.index.json` + `.nomedia` |
| Cofre | `<pasta privada>/vault` | Mesmo formato da Lixeira |
| Miniaturas | `<temporário>/folio_thumbs` | JPEG ou PNG, limite de 200 MB |
| Registro de erros | `<pasta privada>/folio.log` | Texto, até 256 KB, sem caminhos |

O índice da Lixeira e do Cofre mapeia `caminho atual → { original, at }`.

## 5. Fluxos de ponta a ponta

### Abertura

```mermaid
sequenceDiagram
    participant M as main
    participant S as Splash
    participant R as DeviceRepository
    participant H as Pastas
    M->>M: log, DI, limpar miniaturas, purgar Lixeira (sem bloquear)
    M->>S: runApp
    alt onboarding concluído
        S->>R: varrer o aparelho (espera terminar)
        S->>H: abre já preenchida
        Note over H: sem permissão, mostra a tela de permissão
    else primeiro acesso
        S->>S: Boas-vindas
    end
```

### Mover para a Lixeira ou para o Cofre

```mermaid
flowchart TD
    A["Arquivo"] --> B{"Renomear funciona?"}
    B -- sim --> E["Atualiza o índice e avisa o MediaStore"]
    B -- "não (outro volume)" --> C["Copia e confere o tamanho"]
    C -- igual --> D["Apaga a origem"] --> E
    C -- diferente --> F["Apaga a cópia; a origem fica"]
```

**Se o índice falhar:** a escrita é atômica (temporário e troca) e guarda `.bak`. Se os dois estiverem ilegíveis, o estragado vira `.corrupt` e os arquivos sem registro voltam à lista, restauráveis em `Pictures/Recuperados`.

Mover para o Cofre também apaga as miniaturas daquelas fotos.

## 6. Integrações externas

Nenhum serviço de rede. As integrações são com o Android: permissão de arquivos, biometria, MediaStore, compartilhamento, impressão e "Abrir com".

| Permissão | Para quê |
|---|---|
| `MANAGE_EXTERNAL_STORAGE` | Ler, mover e apagar (Android 11+) |
| `READ_EXTERNAL_STORAGE` (até API 32), `WRITE_EXTERNAL_STORAGE` (até API 29) | Versões antigas |
| `USE_BIOMETRIC` | Cofre |

As permissões `READ_MEDIA_*` trazidas por bibliotecas são removidas no manifest.

## 7. Segurança

- **PIN:** PBKDF2-HMAC-SHA256 com 100 mil voltas e sal de 16 bytes, derivado em outro isolate e comparado em tempo constante. PINs do formato antigo são migrados no primeiro acerto.
- **Cofre:** pasta privada, `FLAG_SECURE`, re-bloqueio após 10 s fora, miniaturas só em memória. **Sem criptografia** ([R-03](DEBITOS-E-RISCOS.md)).
- **Backup do Android:** o manifest não o restringe ([R-02](DEBITOS-E-RISCOS.md)).
- **Entrada:** nomes de arquivo validados na camada de dados.
- **Privacidade:** sem `INTERNET` no manifest principal (só nos de debug e profile).

## 8. Testes e entrega

| O quê | Como |
|---|---|
| Unidade e widget | `flutter test` (166 aprovados em 2026-12-07), inclui acessibilidade |
| Integração | `flutter test integration_test -d <emulador>`. **Desinstala o app** |
| Análise | `flutter analyze` (limpo em 2026-12-07) |
| CI | `.github/workflows/ci.yml`: análise, testes com cobertura e APK release |
| Vulnerabilidades | `security.yml` (OSV Scanner, a cada push e semanal) e Dependabot |

Sem os secrets da keystore, o APK do CI sai assinado com a chave de debug. Assinatura em [ASSINATURA-RELEASE.md](ASSINATURA-RELEASE.md).

**Ao mexer em fluxos de arquivo:** chame `MediaSync.scan` depois de mover, copiar, renomear ou excluir, e leve os favoritos junto (`_carryFavorites`).
