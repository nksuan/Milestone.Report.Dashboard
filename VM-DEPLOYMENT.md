# Host the dashboard on Windows VM `nsuan-ilpg01.gar.corp.intel.com`

## Team URL

For initial HTTP deployment:

**http://nsuan-ilpg01.gar.corp.intel.com:3000/**

For production Windows authentication, route the site through IIS rather than exposing the Python server directly:

**http://nsuan-ilpg01.gar.corp.intel.com/**

SSO is not provided by port 3000 itself. The Python server must remain on the VM as the application backend, while IIS handles Windows authentication and proxies traffic to `127.0.0.1:3000`.

## Recommended VM architecture

Browser → IIS Windows authentication → `/api/me.aspx` identity endpoint

Browser → IIS reverse proxy → Python HTTP server on `127.0.0.1:3000`

The team should use an IIS hostname URL without `:3000` in the final configuration.

## Architecture

Browser -> IIS HTTPS hostname -> Windows Authentication (Negotiate/NTLM) -> `/api/me.aspx` -> dashboard

The dashboard does not receive a password. IIS authenticates the signed-in Windows domain account and `/api/me.aspx` returns that user's email and display name.

## VM requirements

- Windows Server VM joined to the Intel corporate domain
- DNS record for the dashboard hostname
- TLS certificate for the hostname
- IIS / ASP.NET 4.8
- Users must be able to reach the VM by hostname
- Domain account lookup must be allowed for `DefaultAppPool` or DirectoryServices must return email addresses

## Deploy

1. Copy the dashboard and these deployment files to `C:\inetpub\wwwroot\AI-Adoption-Dashboard` on the VM.
2. Start the Python dashboard backend on the VM, preferably as a scheduled task or Windows service:

    ```powershell
    cd C:\inetpub\wwwroot\AI-Adoption-Dashboard
    & .\.venv\Scripts\python.exe -m http.server 3000 --bind 127.0.0.1
    ```

3. Install IIS URL Rewrite and Application Request Routing (ARR) on the VM.
4. Open elevated PowerShell and run:

    ```powershell
    Set-ExecutionPolicy -Scope Process Bypass
    .\Setup-IIS-SSO.ps1 -SiteName "AI-Adoption-Dashboard" -Hostname "nsuan-ilpg01.gar.corp.intel.com" -Port 80
    ```

5. Restart IIS:

    ```powershell
    iisreset
    ```

6. Open `http://nsuan-ilpg01.gar.corp.intel.com/` from a domain laptop.

For HTTPS, provide an approved certificate thumbprint and rerun the script:

```powershell
.\Setup-IIS-SSO.ps1 -SiteName "AI-Adoption-Dashboard" -Hostname "nsuan-ilpg01.gar.corp.intel.com" -Port 443 -CertificateThumbprint "YOUR-CERTIFICATE-THUMBPRINT"
```

## DNS and certificate

The system administrator should create a DNS A record for the VM and bind an approved TLS certificate. The browser must trust the certificate chain.

## Browser intranet configuration

For automatic domain sign-in without a password prompt:

- Add `http://hostname` and `https://hostname` to the browser Local intranet zone.
- Enable Integrated Windows Authentication in Internet Explorer / Edge / Chrome policy.
- Chrome and Edge can use Windows integrated authentication after the hostname is in the Local intranet zone.
- Firefox: set `network.automatic-ntlm-auth.trusted-uris` to the hostname if required by team policy.

## Local preview

The existing localhost preview can use `?email=<team-email>` only for testing. This query fallback is ignored for non-localhost deployments.

## 1. Start the Python backend on `127.0.0.1:3000`

Open the dashboard folder on the VM and start the backend from elevated or normal PowerShell:

```powershell
cd C:\inetpub\wwwroot\AI-Adoption-Dashboard
& .\.venv\Scripts\python.exe -m http.server 3000 --bind 127.0.0.1
```

Keep this terminal open for testing. For automatic startup after reboot, create a Windows Scheduled Task:

```powershell
$action = New-ScheduledTaskAction `
    -Execute "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" `
    -Argument '-NoProfile -ExecutionPolicy Bypass -File "C:\inetpub\wwwroot\AI-Adoption-Dashboard\Start-DashboardBackend.ps1"'

$trigger = New-ScheduledTaskTrigger -AtStartup

Register-ScheduledTask `
    -TaskName "AI-Adoption-Dashboard-Backend" `
    -Action $action `
    -Trigger $trigger `
    -Description "Runs the AI Adoption Dashboard on 127.0.0.1:3000" `
    -User "SYSTEM" `
    -RunLevel Highest `
    -Force

Start-ScheduledTask -TaskName "AI-Adoption-Dashboard-Backend"
```

Verify the listener:

```powershell
Get-NetTCPConnection -State Listen -LocalAddress 127.0.0.1 -LocalPort 3000
Invoke-WebRequest http://127.0.0.1:3000/ -UseBasicParsing
```

Do not open port 3000 in the firewall; users will connect through IIS.

## 2. Install IIS URL Rewrite and Application Request Routing

Install both IIS extensions on the VM:

1. Open **IIS Manager**.
2. Select the server node, then open **Get New Web Platform Components**.
3. Search for and install **URL Rewrite 2.1**.
4. Search for and install **Application Request Routing 3.0**.
5. In IIS Manager, select the server node.
6. Open **Application Request Routing Cache**.
7. Select **Server Proxy Settings**.
8. Enable **Enable proxy** and click **Apply**.
9. Run `iisreset` from elevated PowerShell.

If your VM has approved package access, download and install the official IIS Microsoft extensions from:

- URL Rewrite: `https://www.iis.net/downloads/microsoft/url-rewrite`
- Application Request Routing: `https://www.iis.net/downloads/microsoft/application-request-routing`

After installation, IIS must show these modules:

```powershell
Import-Module WebAdministration
Get-WebGlobalModule | Where-Object Name -Match 'Rewrite|ApplicationRequestRouting'
```

The team URL is:

**http://nsuan-ilpg01.gar.corp.intel.com/**
