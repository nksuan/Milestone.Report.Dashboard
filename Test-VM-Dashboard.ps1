param(
    [string]$Hostname = 'nsuan-ilpg01.gar.corp.intel.com'
)

Write-Host '1. IIS service'
Get-Service W3SVC | Select-Object Status,StartType

Write-Host '2. DNS resolution'
Resolve-DnsName $Hostname -ErrorAction SilentlyContinue | Select-Object Name,Type,IPAddress

Write-Host '3. Local IIS page test'
try {
    $page = Invoke-WebRequest "http://127.0.0.1/" -UseBasicParsing -TimeoutSec 10 -Headers @{ Host=$Hostname }
    "IIS status: $($page.StatusCode)"
} catch {
    "IIS failed: $($_.Exception.Message)"
}

Write-Host '4. Team hostname test'
try {
    $page = Invoke-WebRequest "http://$Hostname/" -UseBasicParsing -TimeoutSec 10
    "Team URL status: $($page.StatusCode)"
    if ($page.Content -match 'AI Adoption Dashboard') { 'Dashboard content detected.' }
} catch {
    "Team URL failed: $($_.Exception.Message)"
}

Write-Host '5. SSO endpoint test'
try {
    $identity = Invoke-WebRequest "http://$Hostname/api/me.aspx" -UseBasicParsing -TimeoutSec 10
    "SSO status: $($identity.StatusCode)"
    $identity.Content
} catch {
    "SSO failed: $($_.Exception.Message)"
}
