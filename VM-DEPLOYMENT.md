# Host the dashboard on Windows VM `nsuan-ilpg01.gar.corp.intel.com`

# VM deployment: AI Adoption Dashboard

The dashboard is static and should be hosted directly by IIS. Python is not required in production.

## Team URL

```text
http://nsuan-ilpg01.gar.corp.intel.com/
```

## Run on the VM

Open an Administrator PowerShell prompt in the deployment folder:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Setup-IIS-SSO.ps1
.\Test-VM-Dashboard.ps1
```

If running from Command Prompt instead of PowerShell:

```bat
powershell -NoProfile -ExecutionPolicy Bypass -Command "cd C:\inetpub\AI-Adoption-Dashboard; Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass; .\Setup-IIS-SSO.ps1"
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\inetpub\AI-Adoption-Dashboard\Test-VM-Dashboard.ps1"
```

## What Setup-IIS-SSO.ps1 configures

- IIS and ASP.NET features
- Windows Authentication
- Anonymous Authentication disabled
- IIS application pool
- Dashboard physical path
- Hostname and port 80 binding
- `index.html` default document

## Required Windows Authentication endpoint

IIS serves `/api/me.aspx`, which resolves the signed-in Windows account to an email address.

Test directly:

```powershell
Invoke-WebRequest 'http://nsuan-ilpg01.gar.corp.intel.com/api/me.aspx' -UseBasicParsing
```

## Laptop setup

Add `http://nsuan-ilpg01.gar.corp.intel.com` to the Local intranet zone and enable integrated Windows authentication in Microsoft Edge or Chrome.

## Firewall and DNS

Allow inbound TCP port 80 or 443 in Windows Firewall and any external VM/network firewall. Configure DNS so the VM hostname resolves to the VM IP address.

## Troubleshooting

- Default IIS page: run `Setup-IIS-SSO.ps1` and verify the physical path.
- 401 or login prompt: verify Windows Authentication and Local intranet settings.
- 404 for `/api/me.aspx`: verify ASP.NET is installed and the file exists in the deployment folder.
- Email not in roster: confirm the `/api/me.aspx` email value exactly matches the owner email list.
- HTTPS certificate errors: use an approved TLS certificate and HTTPS binding before production use.
