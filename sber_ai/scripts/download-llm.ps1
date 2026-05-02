param(
  [string]$Url = "https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/Qwen2.5-1.5B-Instruct-Q4_K_M.gguf",
  [string]$OutFile = "models/model.gguf",
  [switch]$Force
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$outPath = Join-Path $root $OutFile
$outDir = Split-Path -Parent $outPath

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

if (Test-Path $outPath) {
  if (-not $Force) {
    Write-Host "Model already exists: $outPath"
    Write-Host "Run with -Force to overwrite."
    exit 0
  }
  Remove-Item -Force $outPath
}

Write-Host "Downloading model to: $outPath"
Write-Host "From: $Url"

curl.exe -L --fail --retry 3 --retry-delay 2 -o $outPath $Url

Write-Host "Done: $outPath"
