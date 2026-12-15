param(
    [string]$AppPath = $PSScriptRoot,
    [int]$Port = 3000
)

Set-Location $AppPath

$python = $null
$pyLauncher = Get-Command py.exe -ErrorAction SilentlyContinue
if ($pyLauncher) {
    $python = 'py.exe'
} else {
    $python = (Get-Command python.exe -ErrorAction Stop).Source
}

if ($python -eq 'py.exe') {
    & py.exe -3 $PSScriptRoot\dashboard_server.py
} else {
    & $python $PSScriptRoot\dashboard_server.py
}
