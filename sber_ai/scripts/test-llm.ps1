$ErrorActionPreference = "Stop"

$body = @{
  model = "local"
  messages = @(
    @{ role = "system"; content = "You are a helpful teacher. Answer briefly with an example." }
    @{ role = "user"; content = "Explain gradient descent in simple terms." }
  )
  temperature = 0.4
  max_tokens = 80
} | ConvertTo-Json -Depth 6

$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)

$res = Invoke-RestMethod -Method POST -Uri "http://127.0.0.1:8081/v1/chat/completions" -ContentType "application/json; charset=utf-8" -Body $bytes

$res | ConvertTo-Json -Depth 6
