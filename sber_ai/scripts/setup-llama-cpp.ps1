param(
  [string]$ReleaseTag = "b8128",
  [string]$OutDir = "llama-bin"
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$outDirAbs = Join-Path $root $OutDir
$zipPath = Join-Path $root "llama-bin-win-cpu-x64.zip"

New-Item -ItemType Directory -Force -Path $outDirAbs | Out-Null

$url = "https://github.com/ggml-org/llama.cpp/releases/download/$ReleaseTag/llama-$ReleaseTag-bin-win-cpu-x64.zip"

Write-Host "Downloading llama.cpp binaries..."
Write-Host "From: $url"

curl.exe -L --fail --retry 3 --retry-delay 2 -o $zipPath $url

Write-Host "Extracting to: $outDirAbs"
if (Test-Path $outDirAbs) {
  Remove-Item -Recurse -Force $outDirAbs
  New-Item -ItemType Directory -Force -Path $outDirAbs | Out-Null
}

Expand-Archive -Path $zipPath -DestinationPath $outDirAbs

Write-Host "Done."

