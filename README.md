# RPE PG AI Adoption Dashboard

Static web dashboard for tracking AI adoption assessments and project portfolios.

## Team URL

```text
http://nsuan-ilpg01.gar.corp.intel.com:3000/
```

## Login

Users enter an email address ending with `@intel.com`.

- The email format is validated in the browser.
- The email is retained for the browser session.
- Users matching the owner roster can submit assessments and manage their projects.
- Other Intel users can open the dashboard but cannot manage owner-specific records.

This is a manual access screen, not credential authentication or verified SSO.

## Run on the VM

Open Administrator PowerShell and run:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
git pull origin main
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Start-Dashboard.ps1
```

Keep the PowerShell window open. It serves the dashboard on:

```text
http://0.0.0.0:3000
```

## Initial deployment

```powershell
mkdir C:\inetpub\AI-Adoption-Dashboard
cd C:\inetpub\AI-Adoption-Dashboard
git clone https://github.com/nksuan/Milestone.Report.Dashboard.git .
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\Start-Dashboard.ps1
```

## Automatic startup

Use Windows Task Scheduler:

1. Create a task named `RPE-AI-Adoption-Dashboard`.
2. Select **Run whether user is logged on or not**.
3. Select **Run with highest privileges**.
4. Add **At startup** as the trigger.
5. Set the action:

```text
Program/script:
C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe

Arguments:
-NoProfile -ExecutionPolicy Bypass -File C:\inetpub\AI-Adoption-Dashboard\Start-Dashboard.ps1
```

## Firewall

Allow inbound TCP port 3000:

```powershell
New-NetFirewallRule `
  -DisplayName 'RPE AI Adoption Dashboard 3000' `
  -Direction Inbound `
  -Protocol TCP `
  -LocalPort 3000 `
  -Action Allow
```

## Verification

On the VM:

```powershell
Invoke-WebRequest http://127.0.0.1:3000/ -UseBasicParsing
Get-NetTCPConnection -State Listen -LocalPort 3000
```

On a laptop:

```text
http://nsuan-ilpg01.gar.corp.intel.com:3000/
```

## Data storage

Assessments and projects are stored in browser `localStorage` and `sessionStorage`.

- Data is browser-specific.
- Clearing browser storage removes the data.
- Shared team-wide storage requires a database or internal API.

## Files

- `index.html` - Dashboard and login page
- `styles.css` - Dashboard styling
- `app.js` - Dashboard, questionnaire, project, and login logic
- `Start-Dashboard.ps1` - VM startup script

## If the login page remains open

1. Stop and restart the VM dashboard server.
2. Pull the latest repository files:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
git pull origin main
```

3. Clear the dashboard login on the laptop:

```text
Press F12 > Application > Local Storage > delete rpe-manual-email
```

4. Reload with a cache bypass:

```text
Ctrl+F5
```

Then enter a valid `*@intel.com` email address and select Continue.
