# RPE PG AI Adoption Dashboard

A static web dashboard for recording AI-adoption assessments and project portfolios. It runs on Windows IIS and identifies the signed-in user through IIS Windows Authentication.

## Team access

After deployment, users open:

```text
http://nsuan-ilpg01.gar.corp.intel.com/
```

They do not need a password in the dashboard. IIS authenticates the laptop's domain session and `/api/me.aspx` maps the Windows identity to the team owner roster.

> **For production, use HTTPS.** HTTP is suitable only for initial VM testing. A certificate and HTTPS binding should be installed before broad distribution.

## Requirements

### VM

- Windows Server joined to the corporate domain
- Administrator access
- IIS 10
- IIS Windows Authentication
- ASP.NET 4.5/4.8 feature
- Network/DNS access to the hostname
- Port 80 open internally; port 443 open for HTTPS
- Approved TLS certificate for HTTPS

### Laptop

- Connected to the corporate network or VPN
- Signed in with a corporate domain account
- Chromium/Edge browser configured to use Windows integrated authentication
- Hostname added to the browser's Local intranet zone

## Option A: Deploy from a local Git checkout

This is the simplest deployment for the existing VM.

Run all commands in **Administrator PowerShell** on the VM.

```powershell
cd C:\inetpub
mkdir AI-Adoption-Dashboard
cd C:\inetpub\AI-Adoption-Dashboard

git clone https://github.com/nksuan/Milestone.Report.Dashboard.git .

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Setup-IIS-SSO.ps1
```

The setup script:

1. Installs required IIS features.
2. Creates an IIS application pool.
3. Creates or updates `AI-Adoption-Dashboard`.
4. Uses `C:\inetpub\AI-Adoption-Dashboard` as the physical path.
5. Enables Windows Authentication.
6. Disables Anonymous Authentication.
7. Sets `index.html` as the default document.
8. Restarts IIS.

A Python backend is **not required** for this deployment because the dashboard is static and IIS serves it directly.

## Option B: Update an existing deployment

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
git pull origin main
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Setup-IIS-SSO.ps1
```

## SSO configuration

The dashboard calls:

```text
/api/me.aspx
```

This endpoint returns the authenticated Windows identity and resolved email address. The dashboard compares the email against the owner roster.

If a user is not in the roster, the dashboard reports:

```text
Email not in team roster
```

If Windows Authentication is not configured or the browser does not send credentials, it reports:

```text
SSO email unavailable
```

Do not use `?email=` on the production VM. That parameter is accepted only for local preview on `localhost` or `127.0.0.1`.

## IIS and Windows Authentication verification

Use Administrator PowerShell:

```powershell
Import-Module WebAdministration

Get-Website -Name 'AI-Adoption-Dashboard' |
    Select-Object Name,State,PhysicalPath,@{Name='Bindings';Expression={$_.Bindings.Collection.BindingInformation}}

Get-WebConfigurationProperty `
    -Filter '/system.webServer/security/authentication/anonymousAuthentication' `
    -Name enabled `
    -Location 'AI-Adoption-Dashboard'

Get-WebConfigurationProperty `
    -Filter '/system.webServer/security/authentication/windowsAuthentication' `
    -Name enabled `
    -Location 'AI-Adoption-Dashboard'
```

Expected values:

- Anonymous Authentication: `False`
- Windows Authentication: `True`
- Website state: `Started`
- Physical path: `C:\inetpub\AI-Adoption-Dashboard`

## Dashboard validation on the VM

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Test-VM-Dashboard.ps1
```

Direct tests:

```powershell
Invoke-WebRequest 'http://127.0.0.1/' -UseBasicParsing
Invoke-WebRequest 'http://nsuan-ilpg01.gar.corp.intel.com/' -UseBasicParsing
Invoke-WebRequest 'http://nsuan-ilpg01.gar.corp.intel.com/api/me.aspx' -UseBasicParsing
```

The `/api/me.aspx` response should contain JSON fields:

```json
{
  "authenticated": true,
  "email": "owner.email@intel.com",
  "name": "Owner Name"
}
```

## Laptop browser setup

For Microsoft Edge or Chrome:

1. Open browser settings.
2. Open the policy or internet settings for Local intranet.
3. Add `http://nsuan-ilpg01.gar.corp.intel.com` to **Local intranet** sites.
4. Enable **Integrated Windows Authentication**.
5. Ensure the laptop is connected to the corporate network or VPN.
6. Open `http://nsuan-ilpg01.gar.corp.intel.com/`.

If the browser requests credentials, verify:

- The hostname is in the Local intranet zone.
- The VM is in the same corporate domain or trusts the user's domain.
- Windows Authentication is enabled in IIS.
- Negotiate/NTLM is enabled.
- The DNS hostname resolves to the VM.
- The VM firewall permits TCP 80 or 443.

Firefox users may need `network.automatic-ntlm-auth.trusted-uris` configured for:

```text
nsuan-ilpg01.gar.corp.intel.com
```

## HTTPS deployment

If an approved certificate is already installed, bind it to the IIS site and update the setup script parameters.

Example placeholder:

```powershell
.\Setup-IIS-SSO.ps1 -Port 443 -CertificateThumbprint 'CERTIFICATE_THUMBPRINT'
```

The certificate script is for binding HTTPS; the exact certificate binding method may require the VM certificate-admin procedure.

The final HTTPS team URL is:

```text
https://nsuan-ilpg01.gar.corp.intel.com/
```

## Data storage

The current dashboard prototype stores questionnaires and projects in browser `localStorage`. This means data is persisted locally in the browser and is not yet shared across users or laptops.

Before management-wide production use, replace `localStorage` with an approved shared database or internal API, such as:

- SQL Server
- SharePoint lists
- Azure SQL
- Azure Static/Functions API

SSO identity should still come from IIS, and write permissions should be enforced by the server.

## Source files

- `index.html`: dashboard pages
- `styles.css`: dashboard styling
- `app.js`: questionnaire, owner, project, chart, and SSO logic
- `api/me.aspx`: IIS Windows identity endpoint
- `web.config`: IIS Windows Authentication configuration
- `Setup-IIS-SSO.ps1`: VM/IIS deployment script
- `Test-VM-Dashboard.ps1`: VM verification script

## Local preview without IIS SSO

From the workspace:

```powershell
cd C:\Users\nsuan\Documents\GHCP\Milestone.Report.Dashboard
.\.venv\Scripts\python.exe -m http.server 3000 --bind 127.0.0.1
```

Open:

```text
http://localhost:3000/
```

For test identity only:

```text
http://localhost:3000/?email=ngiap.kim.suan@intel.com
```

The `email` parameter is ignored outside localhost.

### Execution policy prompt

When PowerShell asks whether to change execution policy, select **Y** or **A**. For the current process only:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
```

### ServerManager module error

The deployment script no longer depends on the optional `ServerManager` PowerShell module. It uses DISM plus IIS WebAdministration. Pull the latest script:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
git pull origin main
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\Setup-IIS-SSO.ps1
```

### SSO endpoint returns 404

Confirm that the file exists:

```powershell
Test-Path C:\inetpub\AI-Adoption-Dashboard\api\me.aspx
```

Then install/recheck IIS ASP.NET and Windows Authentication features through the setup script. Restart IIS:

```powershell
iisreset
.\Test-VM-Dashboard.ps1
```
