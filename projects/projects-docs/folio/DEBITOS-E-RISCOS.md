# Folio — Débitos e riscos

> Achados conferidos no código em 2026-12-07 (commit `b9c6ff9`). Severidade: **crítico** (perde dados ou expõe o usuário), **alto**, **médio**, **baixo**. Os códigos entre parênteses (SEC, ARQ…) são os da análise de 2026-12-04 e do `CHANGELOG.md` do app.

```mermaid
pie showData title Abertos por severidade
    "alto" : 3
    "médio" : 9
    "baixo" : 5
```

| ID | Severidade | Problema | Onde | Correção sugerida | Estado |
|---|---|---|---|---|---|
| R-01 | alto | `storePassword` e `keyPassword` versionados num repositório público desde o commit `787ebfe`. O `.jks` não está no repositório | `android/key.properties` | Gerar outra keystore com senha forte, ignorar o arquivo no git e tirá-lo do índice. A senha antiga continua no histórico | aberto |
| R-02 | alto | O manifest não restringe o backup do Android: os arquivos do Cofre e o hash do PIN podem ir para o backup na nuvem **(inferido do padrão do Android; não verificado em aparelho)** | `android/app/src/main/AndroidManifest.xml` | `android:allowBackup="false"` ou regras que excluam `vault/` e as preferências | aberto |
| R-03 | alto | O Cofre não criptografa os arquivos nem o índice; a biometria só libera a tela (SEC-002) | `lib/features/vault/data/vault_repository_impl.dart` | AES com chave no Android Keystore, em blocos, com migração | aberto |
| R-04 | médio | Acesso total aos arquivos, sujeito a recusa na Play Store, e Lixeira no armazenamento compartilhado, visível a outros apps com o mesmo acesso (SEC-004) | manifest; `trash_repository_impl.dart` | Lixeira na pasta privada; reavaliar MediaStore | aberto |
| R-05 | médio | O aparelho é varrido inteiro a cada abertura, e o splash espera o fim (ARQ-005, PERF-001) | `splash_screen.dart`; `device_scanner.dart` | Índice persistido e incremental; abrir a tela antes de terminar | aberto |
| R-06 | médio | Favoritos são caminhos: se outro app mover ou renomear o arquivo, o favorito se perde (DEBT-006) | `favorites_repository_impl.dart` | Identificador estável pelo MediaStore | aberto |
| R-07 | médio | Nunca conferidos em aparelho: "Abrir com", aviso ao MediaStore, `FLAG_SECURE`, re-bloqueio, índice corrompido, TalkBack **(não verificado)** | — | Executar o roteiro abaixo | aberto |
| R-08 | médio | "Definir como" e "Bloquear" (dentro da pasta) aparecem nos menus e só avisam que não existem | `folder_images_screen.dart`; `image_viewer_screen.dart` | Implementar ou tirar do menu | aberto |
| R-09 | médio | O teste de integração desinstala o app e apaga o Cofre | `integration_test/app_test.dart` | Rodar só em emulador (já avisado no README) | aberto |
| R-10 | médio | Telas importam `data/` e chamam `getIt` direto, o que dificulta testar (ARQ-001, ARQ-002) | `lib/features/*/presentation` | Injetar por construtor, como em Lixeira e Cofre | aberto |
| R-11 | médio | Tema global estático com rebuild forçado da árvore; já causou bug no tema claro (ARQ-003) | `lib/app.dart`; `app_colors.dart` | `ThemeExtension` | aberto |
| R-12 | médio | Seis arquivos com mais de 500 linhas; o maior tem 897 (DEBT-001) | `folder_images_screen.dart`, `image_viewer_screen.dart`, entre outros | Extrair widgets e controllers, protegidos por testes | aberto |
| R-13 | baixo | `/storage/emulated/0` fixo; o Cofre depende da classe concreta da Lixeira (ARQ-004) | scanner, Lixeira, álbuns, diálogos | Centralizar o caminho | aberto |
| R-14 | baixo | README, CONTRIBUTING, `.claude/CLAUDE.md` e comentários do código apontam para documentos apagados no commit `96ac6e4` | repositório do app | Apontar para esta pasta | aberto |
| R-15 | baixo | Só retrato, só pt-BR e cores literais fora da paleta (UX-002 a UX-004) | `lib/` | Quando houver demanda | aberto |
| R-16 | baixo | Sem `LICENSE`; fonte sem o arquivo OFL; política sem contato; rótulo do app é `folio`, em minúscula | raiz, `assets/fonts/`, manifest | Completar antes de publicar | aberto |
| R-17 | baixo | Relatório de build versionado, que suja o `git status` | `android/build/reports/problems/problems-report.html` | Ignorar e tirar do índice | aberto |

## Roteiro para o R-07

Em emulador ou aparelho de teste.

| Passo | Resultado esperado |
|---|---|
| Visualizador → Mais → "Abrir com" | O seletor do Android abre com outros apps |
| Mover, renomear e excluir uma foto; abrir a galeria do sistema | Sem duplicata nem miniatura quebrada |
| Abrir o Cofre e tentar capturar a tela; ver os recentes | Captura bloqueada e conteúdo oculto |
| Sair do app por mais de 10 s com o Cofre aberto | Volta pedindo o PIN |
| Errar o PIN 5 vezes e reiniciar o app | A espera continua |
| Navegar com o TalkBack | Todo controle tem rótulo |
