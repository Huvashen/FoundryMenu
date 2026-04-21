param(
  [string]$Configuration = "Release"
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$frontendPath = Join-Path $root "foundryMenu-app"
$apiPath = Join-Path $root "FoundryMenu.Api"
$frontendDist = Join-Path $frontendPath "dist\foundryMenu-app\browser"
$apiWwwroot = Join-Path $apiPath "wwwroot"
$publishOutput = Join-Path $root "artifacts\azure-publish"

Write-Host "Building Angular frontend..."
Push-Location $frontendPath
try {
  npm.cmd run build
}
finally {
  Pop-Location
}

if (!(Test-Path $frontendDist)) {
  throw "Frontend build output not found at $frontendDist"
}

Write-Host "Preparing API wwwroot..."
New-Item -ItemType Directory -Force -Path $apiWwwroot | Out-Null
Get-ChildItem -Path $apiWwwroot -Force -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $frontendDist '*') -Destination $apiWwwroot -Recurse -Force

Write-Host "Publishing API for Azure..."
New-Item -ItemType Directory -Force -Path $publishOutput | Out-Null
Push-Location $root
try {
  $env:DOTNET_CLI_HOME = $root
  $env:DOTNET_SKIP_FIRST_TIME_EXPERIENCE = '1'
  $env:NUGET_PACKAGES = Join-Path $root '.nuget\packages'
  $env:APPDATA = Join-Path $root '.appdata'

  dotnet publish .\FoundryMenu.Api\FoundryMenu.Api.csproj -c $Configuration -o $publishOutput
}
finally {
  Pop-Location
}

Write-Host ""
Write-Host "Azure publish output ready:"
Write-Host $publishOutput
