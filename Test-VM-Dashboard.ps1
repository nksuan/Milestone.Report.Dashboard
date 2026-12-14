$hostname = 'nsuan-ilpg01.gar.corp.intel.com'

Write-Host '1. IIS service'
Get-Service W3SVC | Select-Object Status,StartType

Write-Host '2. HTTP and backend listeners'
Get-NetTCPConnection -State Listen -LocalPort 80,3000 -ErrorAction SilentlyContinue |
    Select-Object LocalAddress,LocalPort,OwningProcess

Write-Host '3. Backend localhost test'
try {
    $backend = Invoke-WebRequest 'http://127.0.0.1:3000/' -UseBasicParsing -TimeoutSec 10
    "Backend status: $($backend.StatusCode)"
} catch {
    "Backend failed: $($_.Exception.Message)"
}

Write-Host '4. IIS hostname test'
try {
    $site = Invoke-WebRequest "http://$hostname/" -UseBasicParsing -TimeoutSec 10
    "IIS status: $($site.StatusCode)"
} catch {
    "IIS failed: $($_.Exception.Message)"
}

Write-Host '5. SSO endpoint test'
try {
    $identity = Invoke-WebRequest "http://$hostname/api/me.aspx" -UseBasicParsing -TimeoutSec 10
    "SSO status: $($identity.StatusCode)"
    $identity.Content
} catch {
    "SSO failed: $($_.Exception.Message)"
}

Write-Host '6. DNS resolution'
Resolve-DnsName $hostname -ErrorAction SilentlyContinue |
    Select-Object Name,Type,IPAddress
