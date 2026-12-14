param(
    [string]$SiteName = 'AI-Adoption-Dashboard',

    [string]$Hostname = 'nsuan-ilpg01.gar.corp.intel.com',

    [int]$Port = 80,

    [string]$PhysicalPath = $PSScriptRoot,

    [string]$CertificateThumbprint,

    [int]$BackendPort = 3000
)

$ErrorActionPreference = 'Stop'

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Run this script in an elevated PowerShell terminal.'
}

Import-Module ServerManager
$features = @('Web-Server','Web-Windows-Auth','Web-Asp-Net45','Net-Framework-45-ASPNET')
foreach ($feature in $features) {
    $state = (Get-WindowsFeature $feature -ErrorAction SilentlyContinue).InstallState
    if ($state -ne 'Installed') {
        Install-WindowsFeature $feature | Out-Null
    }
}

Import-Module WebAdministration

foreach ($moduleName in @('RewriteModule','ApplicationRequestRouting')) {
    if (-not (Get-WebGlobalModule -Name $moduleName -ErrorAction SilentlyContinue)) {
        Write-Warning "IIS module '$moduleName' is not installed. Install IIS URL Rewrite and Application Request Routing (ARR)."
    }
}

if (-not (Test-Path "IIS:\Sites\$SiteName")) {
    New-Item "IIS:\Sites\$SiteName" -Bindings @{protocol='http';bindingInformation="*:80:$Hostname"} -PhysicalPath $PhysicalPath | Out-Null
}

$site = Get-Item "IIS:\Sites\$SiteName"
Set-ItemProperty "IIS:\Sites\$SiteName" -Name applicationPool -Value 'DefaultAppPool'
Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $PhysicalPath

Set-WebConfigurationProperty -Filter '/system.webServer/security/authentication/anonymousAuthentication' -Name enabled -Value $false -Location $SiteName
Set-WebConfigurationProperty -Filter '/system.webServer/security/authentication/windowsAuthentication' -Name enabled -Value $true -Location $SiteName
Set-WebConfigurationProperty -Filter '/system.webServer/security/authentication/windowsAuthentication/providers' -Name enabled -Value $true -Location $SiteName

Get-WebBinding -Name $SiteName -Protocol http | Remove-WebBinding
New-WebBinding -Name $SiteName -Protocol http -Port 80 -HostHeader $Hostname

if ($CertificateThumbprint) {
    New-Item -Path "IIS:\SslBindings\0.0.0.0!$Port" -Thumbprint $CertificateThumbprint -SSLFlags 0 -ErrorAction SilentlyContinue
    New-WebBinding -Name $SiteName -Protocol https -Port $Port -HostHeader $Hostname -SslFlags 0
}

Set-ItemProperty "IIS:\AppPools\DefaultAppPool" -Name processModel.identityType -Value 'NetworkService'
Set-WebConfigurationProperty -pspath 'MACHINE/WEBROOT/APPHOST' -filter 'system.webServer/proxy' -name enabled -value True

Write-Host "Configured IIS site $SiteName for $Hostname"
Write-Host 'Intranet settings: add the hostname to browser Local intranet zone and enable integrated Windows authentication.'
Write-Host 'Restart IIS with: iisreset'
