param(
    [string]$AppPath = $PSScriptRoot,
    [int]$Port = 3000
)

Set-Location $AppPath
$python = Join-Path $AppPath '.venv\Scripts\python.exe'
if (-not (Test-Path $python)) {
    $python = (Get-Command python.exe -ErrorAction Stop).Source
}

$code = "import http.server, socketserver; handler=http.server.SimpleHTTPRequestHandler; server=socketserver.TCPServer(('127.0.0.1',$Port),handler); print('AI Adoption Dashboard listening on http://127.0.0.1:$Port', flush=True); server.serve_forever()"
& $python -c $code
