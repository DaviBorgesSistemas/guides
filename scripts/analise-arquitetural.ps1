<#
Roda a analise arquitetural (prompts/PROMPT_ANALISE_ARQUITETURAL.md) de ponta a ponta, sem
supervisao humana:

  1. Arquiva qualquer analise anterior encontrada em docs/ (nunca sobrescreve).
  2. Coleta evidencias reais do stack detectado (audit, outdated, grafo de dependencias,
     licencas) via ferramentas de linha de comando - nunca ferramentas que alteram o projeto.
  3. Monta o prompt final (prompt base + adendo de execucao headless).
  4. Chama `claude -p` restrito a Read/Glob/Grep/Write, sem Bash/Edit/sub-agentes.
  5. Confere quais dos 6 arquivos finais foram de fato gerados em docs/.

USO
  .\scripts\analise-arquitetural.ps1                              # analisa o diretorio atual
  .\scripts\analise-arquitetural.ps1 -ProjectPath C:\caminho\app  # analisa outro projeto
  .\scripts\analise-arquitetural.ps1 -SkipEvidence                # pula a coleta de evidencias
  .\scripts\analise-arquitetural.ps1 -DryRun                      # so prepara tudo, nao chama a IA

REQUISITOS
  - Claude Code CLI instalado e autenticado (`claude --version`).
  - Rode isso apenas contra projetos em que voce confia: o modo -p pula o dialogo de
    confianca do workspace.
  - Ferramentas de diagnostico (npm, npx, dart/flutter, pip, go, cargo, composer) sao
    opcionais - o que nao estiver instalado e simplesmente pulado e registrado no manifesto.
#>

[CmdletBinding()]
param(
    [string]$ProjectPath = ".",
    [double]$MaxBudgetUsd = 3.0,
    [ValidateSet("low", "medium", "high", "max")]
    [string]$Effort = "high",
    [switch]$SkipEvidence,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

function Invoke-Diagnostic {
    param([string]$Name, [string]$OutFile, [scriptblock]$Command)
    Write-Host "  - $Name..."
    try {
        $output = & $Command | Out-String
        Set-Content -Path (Join-Path $EvidenceDir $OutFile) -Value $output -Encoding utf8
        $script:manifest += "[OK] $Name -> $OutFile (exit code $LASTEXITCODE)"
    } catch {
        $script:manifest += "[FALHOU] $Name -> $($_.Exception.Message)"
    }
}

# --- 0. Validar ambiente e caminhos ---
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
    throw "Claude Code CLI ('claude') nao encontrado no PATH. Instale/autentique antes de rodar este script."
}

$ProjectPath = (Resolve-Path $ProjectPath).Path
if (-not (Test-Path $ProjectPath -PathType Container)) {
    throw "Caminho de projeto invalido: $ProjectPath"
}

$PromptFile = Join-Path $PSScriptRoot "..\prompts\PROMPT_ANALISE_ARQUITETURAL.md"
$PromptFile = (Resolve-Path $PromptFile).Path

Write-Host "Projeto alvo: $ProjectPath"
Write-Host "Prompt base: $PromptFile"

$DocsDir = Join-Path $ProjectPath "docs"
$Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$AnalysisFiles = @(
    "ARCHITECTURAL_REVIEW.md",
    "SECURITY_REPORT.md",
    "TECH_DEBT_REGISTER.md",
    "ACTION_PLAN.md",
    "IMPROVEMENT_ROADMAP.md",
    "EXECUTIVE_SUMMARY.md"
)

# --- 1. Arquivar analise anterior (regra 8 do prompt) ---
if (Test-Path $DocsDir) {
    $existing = @($AnalysisFiles | ForEach-Object { Join-Path $DocsDir $_ } | Where-Object { Test-Path $_ })
    if ($existing.Count -gt 0) {
        $prevDate = (Get-Item $existing[0]).LastWriteTime.ToString("yyyy-MM-dd")
        $archiveDir = Join-Path $DocsDir "archive\$prevDate"
        New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
        foreach ($f in $existing) {
            Move-Item -Path $f -Destination $archiveDir -Force
        }
        Write-Host "Analise anterior arquivada em: $archiveDir"
    }
}

New-Item -ItemType Directory -Force -Path $DocsDir | Out-Null
$EvidenceDir = Join-Path $DocsDir "_evidence\$Timestamp"
New-Item -ItemType Directory -Force -Path $EvidenceDir | Out-Null

# --- 2. Coleta de evidencias reais (regra 9 do prompt) ---
$manifest = @()

if (-not $SkipEvidence) {
    Write-Host "Coletando evidencias reais do stack detectado..."
    Push-Location $ProjectPath
    try {
        if (Test-Path "package.json") {
            Invoke-Diagnostic "npm outdated" "npm-outdated.json" { npm outdated --json }
            Invoke-Diagnostic "npm audit" "npm-audit.json" { npm audit --json }
            Invoke-Diagnostic "madge (grafo de dependencias/circulares)" "madge.txt" { npx --yes madge --circular --extensions js,jsx,ts,tsx . }
            Invoke-Diagnostic "license-checker" "licenses.json" { npx --yes license-checker --json }
        }
        if (Test-Path "pubspec.yaml") {
            $pubCmd = if (Test-Path "android") { "flutter" } else { "dart" }
            Invoke-Diagnostic "$pubCmd pub outdated" "pub-outdated.json" { & $pubCmd pub outdated --json }
        }
        if ((Test-Path "requirements.txt") -or (Test-Path "pyproject.toml")) {
            Invoke-Diagnostic "pip list --outdated" "pip-outdated.json" { pip list --outdated --format=json }
            if (Get-Command pip-audit -ErrorAction SilentlyContinue) {
                Invoke-Diagnostic "pip-audit" "pip-audit.json" { pip-audit -f json }
            } else {
                $manifest += "[PULADO] pip-audit -> ferramenta nao instalada"
            }
        }
        if (Test-Path "go.mod") {
            Invoke-Diagnostic "go list -u -m all" "go-outdated.txt" { go list -u -m all }
        }
        if (Test-Path "Cargo.toml") {
            if (Get-Command cargo-outdated -ErrorAction SilentlyContinue) {
                Invoke-Diagnostic "cargo outdated" "cargo-outdated.txt" { cargo outdated }
            } else {
                $manifest += "[PULADO] cargo-outdated -> ferramenta nao instalada"
            }
        }
        if (Test-Path "composer.json") {
            Invoke-Diagnostic "composer outdated" "composer-outdated.json" { composer outdated --format=json }
        }

        $coveragePaths = @("coverage/coverage-summary.json", "coverage/lcov.info", ".coverage", "htmlcov/index.html", "coverage.xml")
        $foundCoverage = @($coveragePaths | Where-Object { Test-Path $_ })
        if ($foundCoverage.Count -gt 0) {
            $manifest += "[OK] Relatorio de cobertura pre-existente encontrado: $($foundCoverage -join ', ')"
        } else {
            $manifest += "[PULADO] Nenhum relatorio de cobertura pre-existente encontrado (a suite de testes nao e executada automaticamente por este script)"
        }
    } finally {
        Pop-Location
    }
} else {
    $manifest += "[PULADO] Coleta de evidencias desabilitada via -SkipEvidence"
}

Set-Content -Path (Join-Path $EvidenceDir "MANIFEST.txt") -Value ($manifest -join "`n") -Encoding utf8
Write-Host "Evidencias salvas em: $EvidenceDir"

# --- 3. Montar prompt final ---
$basePrompt = Get-Content -Path $PromptFile -Raw

$headlessAddendum = @"

---

## ADENDO - EXECUCAO HEADLESS (gerado automaticamente pelo script analise-arquitetural.ps1)

Esta execucao roda sem supervisao humana. Os pontos abaixo sobrescrevem o que for
conflitante nas regras acima, apenas para esta sessao:

- Projeto alvo desta analise: ``$ProjectPath``
- Ferramentas disponiveis nesta sessao: Read, Glob, Grep, Write. Bash, Edit e Agent
  (sub-agentes) NAO estao disponiveis - nao tente usa-los.
- Evidencias quantitativas ja foram coletadas por um script externo e estao em
  ``$EvidenceDir``. Leia ``MANIFEST.txt`` primeiro para saber o que rodou, falhou ou foi
  pulado, e use esses arquivos como a evidencia exigida pela regra 9 em vez de tentar
  rodar ferramentas voce mesmo. Itens marcados [FALHOU] ou [PULADO] devem ser reportados
  como "pendente de verificacao manual", nunca estimados.
- TodoWrite nao esta disponivel; mantenha o progresso apenas no seu raciocinio interno.
- Escreva os 6 arquivos finais apenas dentro de ``$DocsDir`` (pode criar subpastas). Nao
  escreva em nenhum outro caminho do projeto.
- Esta e uma sessao nao interativa: nao faca perguntas, ninguem vai responder. Onde houver
  ambiguidade, decida com o critério mais conservador e registre a suposicao no relatorio.
"@

$finalPrompt = $basePrompt + $headlessAddendum
$finalPromptFile = Join-Path $EvidenceDir "PROMPT_FINAL.md"
Set-Content -Path $finalPromptFile -Value $finalPrompt -Encoding utf8

if ($DryRun) {
    Write-Host "DryRun: prompt final gerado em $finalPromptFile. Nenhuma chamada a IA foi feita."
    exit 0
}

# --- 4. Chamar Claude Code headless ---
Write-Host "Chamando 'claude -p' (pode levar varios minutos)..."
Write-Host ""

# JSON inline como argumento sofre com um bug de quoting do PowerShell ao chamar
# executaveis nativos (as aspas internas somem) - por isso gravamos em arquivo.
$mcpConfigFile = Join-Path $EvidenceDir "mcp-config-empty.json"
Set-Content -Path $mcpConfigFile -Value '{"mcpServers":{}}' -Encoding utf8

$budgetArg = $MaxBudgetUsd.ToString([System.Globalization.CultureInfo]::InvariantCulture)
$claudeArgs = @(
    "-p",
    "--output-format", "stream-json",
    "--verbose",
    "--tools", "Read,Glob,Grep,Write",
    "--strict-mcp-config",
    "--mcp-config", $mcpConfigFile,
    "--permission-mode", "acceptEdits",
    "--effort", $Effort,
    "--max-budget-usd", $budgetArg
)

$finalResult = $null
$startTime = Get-Date

Push-Location $ProjectPath
try {
    Get-Content -Path $finalPromptFile -Raw | & claude @claudeArgs | ForEach-Object {
        $line = $_
        if ([string]::IsNullOrWhiteSpace($line)) { return }
        try {
            $evt = $line | ConvertFrom-Json
        } catch {
            return
        }

        $elapsed = [math]::Round(((Get-Date) - $startTime).TotalSeconds)

        switch ($evt.type) {
            "system" {
                if ($evt.subtype -eq "init") {
                    Write-Host "[sessao iniciada] ferramentas liberadas: $($evt.tools -join ', ')"
                }
            }
            "assistant" {
                foreach ($block in $evt.message.content) {
                    if ($block.type -eq "tool_use") {
                        $detail = ""
                        if ($block.input.file_path) { $detail = $block.input.file_path }
                        elseif ($block.input.pattern) { $detail = $block.input.pattern }
                        Write-Host ("  [{0,4}s] {1}: {2}" -f $elapsed, $block.name, $detail)
                    } elseif ($block.type -eq "text" -and $block.text) {
                        Write-Host "  $($block.text)"
                    }
                }
            }
            "result" {
                $script:finalResult = $evt
            }
        }
    }
    $exitCode = $LASTEXITCODE
} finally {
    Pop-Location
}

if ($exitCode -ne 0) {
    Write-Error "claude terminou com codigo $exitCode."
    exit $exitCode
}

Write-Host ""
if ($finalResult) {
    Write-Host ("Concluido em {0}s ({1} turnos). Custo estimado: `${2} USD" -f [math]::Round($finalResult.duration_ms / 1000, 1), $finalResult.num_turns, $finalResult.total_cost_usd)
    if ($finalResult.is_error) {
        Write-Warning "A sessao terminou com erro: $($finalResult.result)"
    }
} else {
    Write-Warning "Nao foi recebido um evento de resultado final (verifique a saida acima)."
}

# --- 5. Verificacao final ---
Write-Host ""
Write-Host "Arquivos gerados em ${DocsDir}:"
$created = @($AnalysisFiles | Where-Object { Test-Path (Join-Path $DocsDir $_) })
$created | ForEach-Object { Write-Host "  - $_" }

$missing = @($AnalysisFiles | Where-Object { -not (Test-Path (Join-Path $DocsDir $_)) })
if ($missing.Count -gt 0) {
    Write-Warning "Arquivos esperados que NAO foram encontrados: $($missing -join ', ')"
}
