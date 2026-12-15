param(
    [string]$SiteName = 'AI-Adoption-Dashboard',
    [string]$Hostname = 'nsuan-ilpg01.gar.corp.intel.com',
    [int]$Port = 80,
    [string]$PhysicalPath = $PSScriptRoot,
    [string]$CertificateThumbprint
)

$ErrorActionPreference = 'Stop'

$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = New-Object Security.Principal.WindowsPrincipal($identity)
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Run this script from an elevated Administrator PowerShell.'
}

Import-Module WebAdministration -ErrorAction Stop

if (Get-Command dism.exe -ErrorAction SilentlyContinue) {
    $dismFeatures = @(
        'IIS-WebServerRole',
        'IIS-WebServer',
        'IIS-WindowsAuthentication',
        'IIS-ASPNET45'
    )
    foreach ($featureName in $dismFeatures) {
        & dism.exe /Online /Enable-Feature /FeatureName:$featureName /All /NoRestart 2>$null | Out-Null
    }
}

$appPoolName = "${SiteName}-AppPool"
if (-not (Test-Path "IIS:\AppPools\$appPoolName")) {
    New-WebAppPool -Name $appPoolName | Out-Null
}
Set-ItemProperty "IIS:\AppPools\$appPoolName" -Name managedRuntimeVersion -Value 'v4.0'
Set-ItemProperty "IIS:\AppPools\$appPoolName" -Name processModel.identityType -Value 'ApplicationPoolIdentity'

if (-not (Test-Path "IIS:\Sites\$SiteName")) {
    New-Website -Name $SiteName -PhysicalPath $PhysicalPath -ApplicationPool $appPoolName -Port $Port -HostHeader $Hostname | Out-Null
} else {
    Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $PhysicalPath
    Set-ItemProperty "IIS:\Sites\$SiteName" -Name applicationPool -Value $appPoolName
    Get-WebBinding -Name $SiteName -Protocol http -ErrorAction SilentlyContinue | Remove-WebBinding
    New-WebBinding -Name $SiteName -Protocol http -Port $Port -HostHeader $Hostname
}

Set-WebConfigurationProperty -Filter '/system.webServer/security/authentication/anonymousAuthentication' -Name enabled -Value $false -Location $SiteName
Set-WebConfigurationProperty -Filter '/system.webServer/security/authentication/windowsAuthentication' -Name enabled -Value $true -Location $SiteName
Set-WebConfigurationProperty -Filter '/system.webServer/security/authentication/windowsAuthentication/providers' -Name enabled -Value $true -Location $SiteName

Start-Website -Name $SiteName
& "$env:SystemRoot\System32\inetsrv\appcmd.exe" set config $SiteName '/section:system.webServer/defaultDocument' '/enabled:true' '/commit:apphost' 2>$null
& iisreset

$scheme = 'http'
if ($CertificateThumbprint) { $scheme = 'https' }

Write-Host "IIS site '$SiteName' configured."
Write-Host "Physical path: $PhysicalPath"
Write-Host "Team URL: $scheme`://$Hostname/"
Write-Host 'Test SSO endpoint: '$scheme`://$Hostname/api/me.aspx

$mePage = Join-Path $PhysicalPath 'api\me.aspx'
if (-not (Test-Path $mePage)) {
    Write-Warning "SSO endpoint is missing: $mePage"
}
