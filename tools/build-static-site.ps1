$ErrorActionPreference = 'Stop'
$Root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$Node = Get-Command node.exe -ErrorAction SilentlyContinue
if (-not $Node) { throw 'Node.js is required to build the site. Install Node.js, then run build-static-site.bat again.' }

Push-Location $Root
try {
    & $Node.Source 'tools/build-static-site.mjs'
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
    Pop-Location
}
