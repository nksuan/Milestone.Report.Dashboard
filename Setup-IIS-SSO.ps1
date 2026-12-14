param(
    [string]$SiteName = 'AI-Adoption-Dashboard',
    [string]$Hostname = 'nsuan-ilpg01.gar.corp.intel.com',
    [int]$Port = 80,
    [string]$PhysicalPath = $PSScriptRoot,
    [string]$CertificateThumbprint,
    [int]$BackendPort = 3000
)

$ErrorActionPreference = 'Stop'

$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = New-Object Security.Principal.WindowsPrincipal($identity)
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Run this script in an elevated PowerShell terminal.'
}

Import-Module ServerManager
$features = @('Web-Server','Web-Windows-Auth','Web-Asp-Net45','Net-Framework-45-ASPNET')
foreach ($feature in $features) {
    $featureInfo = Get-WindowsFeature $feature -ErrorAction SilentlyContinue
    if ($featureInfo -and $featureInfo.InstallState -ne 'Installed') {
        Install-WindowsFeature $feature | Out-Null
    }
}

$appcmd = Join-Path $env:SystemRoot 'System32\inetsrv\appcmd.exe'
if (-not (Test-Path $appcmd)) { throw 'IIS appcmd.exe was not found.' }

& $appcmd add apppool ('/name:{0}-Backend' -f $SiteName) '/processModel.identityType:NetworkService' 2>$null
& $appcmd set apppool ('/apppool.name:{0}-Backend' -f $SiteName) '/processModel.identityType:NetworkService'

$existingSite = & $appcmd list site $SiteName 2>$null
if (-not $existingSite) {
    & $appcmd add site ('/site.name:{0}' -f $SiteName) ('/physicalPath:{0}' -f $PhysicalPath)
}

& $appcmd set site ('/site.name:{0}' -f $SiteName) ('/physicalPath:{0}' -f $PhysicalPath)
& $appcmd set site ('/site.name:{0}' -f $SiteName) ('/bindings:http/*:{0}:{1}' -f $Port,$Hostname)
& $appcmd set app ('/app.name:{0}/' -f $SiteName) ('/applicationPool:{0}-Backend' -f $SiteName)

& $appcmd set config $SiteName '/section:system.webServer/security/authentication/anonymousAuthentication' '/enabled:false' '/commit:apphost'
& $appcmd set config $SiteName '/section:system.webServer/security/authentication/windowsAuthentication' '/enabled:true' '/commit:apphost'
& $appcmd set config $SiteName '/section:system.webServer/proxy' '/enabled:true' '/preserveHostHeader:true' '/commit:apphost'

$backendScript = Join-Path $PhysicalPath 'Start-DashboardBackend.ps1'
$action = New-ScheduledTaskAction -Execute (Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe') -Argument ('-NoProfile -ExecutionPolicy Bypass -File "{0}"' -f $backendScript)
$trigger = New-ScheduledTaskTrigger -AtStartup
Register-ScheduledTask -TaskName 'AI-Adoption-Dashboard-Backend' -Action $action -Trigger $trigger -Description 'Runs the AI Adoption Dashboard backend on 127.0.0.1:3000' -User 'SYSTEM' -RunLevel Highest -Force | Out-Null
Start-ScheduledTask -TaskName 'AI-Adoption-Dashboard-Backend'

& $appcmd start site ('/site.name:{0}' -f $SiteName)

$scheme = 'http'
if ($CertificateThumbprint) { $scheme = 'https' }
$portSuffix = ''
if ($Port -ne 80 -and $Port -ne 443) { $portSuffix = (':{0}' -f $Port) }

Write-Host ('Configured IIS site {0}' -f $SiteName)
Write-Host ('Physical path: {0}' -f $PhysicalPath)
Write-Host ('Team URL: {0}://{1}{2}/' -f $scheme,$Hostname,$portSuffix)
Write-Host 'Restart IIS with iisreset after installing URL Rewrite and ARR.'
