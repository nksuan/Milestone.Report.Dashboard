# RPE PG AI Adoption Dashboard

Static web dashboard for tracking AI adoption assessments and project portfolios.

## Team URL

```text
http://nsuan-ilpg01.gar.corp.intel.com:3000/
```

## Login

Enter an email address ending with `@intel.com`, then select **Continue**.

This is a manual access screen. It does not verify an SSO password or authenticate credentials.

## VM startup

Run in Administrator PowerShell:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
git pull origin main
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Start-Dashboard.ps1
```

Keep the terminal open. The startup script uses `dashboard_server.py` and sends no-cache headers.

## First-time VM deployment

```powershell
mkdir C:\inetpub\AI-Adoption-Dashboard
cd C:\inetpub\AI-Adoption-Dashboard
git clone https://github.com/nksuan/Milestone.Report.Dashboard.git .
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Start-Dashboard.ps1
```

## Windows Firewall

```powershell
New-NetFirewallRule -DisplayName 'RPE AI Adoption Dashboard 3000' -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

## Verification

```powershell
Invoke-WebRequest http://127.0.0.1:3000/ -UseBasicParsing
Get-NetTCPConnection -State Listen -LocalPort 3000
```

## HTTP browser compatibility

The dashboard uses an HTTP-compatible project ID generator because `crypto.randomUUID()` is unavailable on many HTTP browser contexts.

## If the laptop remains on the login page

1. Pull and restart the VM server.
2. Close the dashboard browser tab.
3. Open `http://nsuan-ilpg01.gar.corp.intel.com:3000/`.
4. Press `Ctrl+F5`.
5. Enter a valid `*@intel.com` email address.
6. Select **Continue**.

## Automatic startup

Create a Task Scheduler task named `RPE-AI-Adoption-Dashboard`:

- Run whether the user is logged on or not.
- Run with highest privileges.
- Trigger: At startup.
- Program: `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`
- Arguments: `-NoProfile -ExecutionPolicy Bypass -File C:\inetpub\AI-Adoption-Dashboard\Start-Dashboard.ps1`

## Data storage

Assessments and projects are stored in browser `localStorage`. Data is browser-specific until a shared database or API is implemented.

## Files

- `index.html` — Dashboard and login page
- `styles.css` — Dashboard styling
- `app.js` — Dashboard, owner, questionnaire, project, and login logic
- `dashboard_server.py` — VM HTTP server with no-cache responses
- `Start-Dashboard.ps1` — VM startup script
