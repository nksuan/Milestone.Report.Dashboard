param(
    [string]$AppPath = $PSScriptRoot,
    [int]$Port = 3000
)

Set-Location $AppPath
$python = (Get-Command py.exe -ErrorAction SilentlyContinue)
if ($python) {
    & py.exe -3 -m http.server $Port --bind 0.0.0.0
} else {
    & python.exe -m http.server $Port --bind 0.0.0.0
}
