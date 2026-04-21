$ErrorActionPreference = 'Stop'

$frontendRoot = Split-Path -Parent $PSScriptRoot
$apiProject = Join-Path (Split-Path -Parent $frontendRoot) 'FoundryMenu.Api\FoundryMenu.Api.csproj'
$ngCli = Join-Path $frontendRoot 'node_modules\.bin\ng.cmd'
$apiHealthUrl = 'http://localhost:5140/api/catalog'

function Test-Api {
  try {
    Invoke-WebRequest -Uri $apiHealthUrl -UseBasicParsing -TimeoutSec 2 | Out-Null
    return $true
  } catch {
    return $false
  }
}

if (-not (Test-Api)) {
  Start-Process -FilePath 'dotnet' -ArgumentList @('run', '--project', $apiProject, '--launch-profile', 'http') -WorkingDirectory (Split-Path $apiProject) -WindowStyle Hidden

  for ($attempt = 0; $attempt -lt 15; $attempt++) {
    Start-Sleep -Seconds 2
    if (Test-Api) {
      break
    }
  }
}

& $ngCli serve --proxy-config proxy.conf.json
