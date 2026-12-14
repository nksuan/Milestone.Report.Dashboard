param(
    [string]$AppPath = $PSScriptRoot,
    [int]$Port = 3000
)

$python = Join-Path $AppPath '.venv\Scripts\python.exe'
if (-not (Test-Path $python)) {
    $python = (Get-Command python.exe -ErrorAction Stop).Source
}

Set-Location $AppPath
& $python -m http.server $Port --bind 127.0.0.1
