# RPE PG AI Adoption Dashboard

A static AI-adoption dashboard hosted on the VM and protected by a manual Intel email login page.

## Team URL

```text
http://nsuan-ilpg01.gar.corp.intel.com:3000/
```

## Manual login

Users enter an email address ending with `@intel.com`.

- The email must be valid in browser format.
- The account is stored for the browser session.
- Team owners are matched against the owner roster and email list.
- Unrecognized Intel accounts can view the dashboard but cannot submit or manage owner-specific records.

This login does not authenticate credentials or replace corporate security controls. It is an access screen for the approved dashboard URL.

## Run locally on Windows

Open PowerShell or Command Prompt in the workspace and run:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
py -3 -m http.server 3000 --bind 0.0.0.0
```

The server should listen on port 3000. For a VM-safe localhost-only test:

```powershell
py -3 -m http.server 3000 --bind 127.0.0.1
```

## Run on the VM

Clone or pull the repository:

```powershell
cd C:\inetpub
mkdir AI-Adoption-Dashboard
cd C:\inetpub\AI-Adoption-Dashboard
git clone https://github.com/nksuan/Milestone.Report.Dashboard.git .
```

Start the dashboard as a persistent process:

```powershell
cd C:\inetpub\AI-Adoption-Dashboard
py -3 -m http.server 3000 --bind 0.0.0.0
```

Keep the terminal open for testing, or create a Windows Scheduled Task for automatic startup.

## Automatic startup with Task Scheduler

Create `Start-Dashboard.ps1`:

```powershell
Set-Location C:\inetpub\AI-Adoption-Dashboard
py -3 -m http.server 3000 --bind 0.0.0.0
```

In Task Scheduler:

1. Create a task named `RPE-AI-Adoption-Dashboard`.
2. Set **Run whether user is logged on or not**.
3. Set **Run with highest privileges**.
4. Select **At startup** as the trigger.
5. Set the action to:

```text
Program/script: C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe
Arguments: -NoProfile -ExecutionPolicy Bypass -File C:\inetpub\AI-Adoption-Dashboard\Start-Dashboard.ps1
```

## VM firewall

Allow inbound TCP port 3000 in Windows Firewall:

```powershell
New-NetFirewallRule -DisplayName 'RPE AI Adoption Dashboard 3000' -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

Remove or change this rule if the VM is behind a network firewall that already controls access.

## Verify from the VM

```powershell
Invoke-WebRequest http://127.0.0.1:3000/ -UseBasicParsing
Get-NetTCPConnection -State Listen -LocalPort 3000
```

## Verify from a laptop

Open:

```text
http://nsuan-ilpg01.gar.corp.intel.com:3000/
```

The laptop should enter a valid Intel email address before seeing the dashboard.

## Data storage

The current dashboard stores assessments and projects in browser `localStorage` and `sessionStorage`.

- Assessments and projects are browser-specific.
- The login is not a server authentication system.
- Shared team-wide data requires a backend database or approved internal API.

## Source files

- `index.html`: dashboard and login page
- `styles.css`: dashboard and login styling
- `app.js`: questionnaire, owner, project, chart, and manual login logic
- `package.json`: optional project metadata
