param(
  [string]$Model = "models/model.gguf",
  [int]$Port = 8080,
  [int]$Ctx = 2048,
  [int]$Threads = 4
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

$server = Get-ChildItem -Path (Join-Path $root "llama-bin") -Recurse -Filter "llama-server.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $server) {
  throw "llama-server.exe not found. Run scripts/setup-llama-cpp.ps1 first."
}

$modelAbs = Join-Path $root $Model
if (-not (Test-Path $modelAbs)) {
  throw "Model not found: $modelAbs. Run scripts/download-llm.ps1 first."
}

Write-Host "Starting llama-server: $($server.FullName)"
Write-Host "Model: $modelAbs"
Write-Host "Port: $Port"

& $server.FullName -m $modelAbs --port $Port -c $Ctx -t $Threads

