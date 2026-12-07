# Folio — Assinatura do release

O Android só atualiza um app se a nova versão tiver a mesma chave. A chave de debug não serve para publicar.

## Como o build decide

`android/app/build.gradle.kts` lê `android/key.properties`:

| Situação | Resultado |
|---|---|
| O arquivo existe | Release assinado com a sua chave |
| Não existe | Chave de debug, com aviso. Só para testar |
| Não existe e `FOLIO_REQUIRE_SIGNING=1` | O build falha. Use em builds de publicação |

> ⚠️ Hoje o `key.properties` está versionado ([R-01](DEBITOS-E-RISCOS.md)).

## Passo a passo

1. Gere a keystore **fora** do projeto:

```powershell
keytool -genkeypair -v -keystore $env:USERPROFILE\chaves\folio-release.jks `
  -alias folio -keyalg RSA -keysize 2048 -validity 10000
```

2. Copie `android/key.properties.example` para `android/key.properties`, preencha e acrescente `key.properties` ao `android/.gitignore`. Use `/` no caminho; se houver acento (ex.: `á`), escreva como escape Unicode (`á`), senão o Gradle não acha a keystore.

3. Gere o release:

```powershell
$env:FOLIO_REQUIRE_SIGNING = "1"
flutter build appbundle --release   # Play Store
flutter build apk --release         # instalar direto
```

4. Confira a chave em `android/`: `.\gradlew.bat :app:signingReport`. Na variante `release` deve aparecer a sua keystore, não `debug.keystore`.

## No CI

Cadastre em *Settings → Secrets → Actions*: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` e `KEY_ALIAS`. O workflow usa a mesma senha para a keystore e para a chave.

## Cuidados

- Faça backup da keystore e das senhas. Perdê-las impede atualizar o app.
- Na Play Store, ative o **Play App Signing**.
