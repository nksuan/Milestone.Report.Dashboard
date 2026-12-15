# RPE PG AI Adoption Dashboard

Static web dashboard for tracking AI adoption assessments and project portfolios.

## Team URL

```text
http://nsuan-ilpg01.gar.corp.intel.com:3000/
```

## Login

Enter an email address ending with `@intel.com`, then select **Continue**.

This is a manual access screen. It does not verify an SSO password or authenticate credentials.

## Permissions

- `ngiap.kim.suan@intel.com` is the superuser.
- The superuser can add or edit team users.
- The superuser can add, edit, or delete every owner's projects.
- The superuser can select another owner and override that owner's questionnaire level.
- Normal users can submit or update only their own questionnaire.
- Normal users can add, edit, or delete only their own projects.
- All users can view other users' project details.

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

## Questionnaire and activity history

Each submission is saved as a separate questionnaire record, including the owner, submitting email, timestamp, all 20 responses, confidence, evidence, and any manager override. Re-submitting on the same date creates a new record rather than replacing an earlier one.

The History page contains:

- The latest 100 activity events, including login, questionnaire submission, project changes, and user-roster changes.
- The latest 100 submitted questionnaires, with expandable saved answers.

History and questionnaire records currently live in this browser's `localStorage`. They are not shared across different laptops or browsers and can be removed when browser data is cleared. For a shared team archive, connect the dashboard to an approved server-side database/API.

## Important access limitation

Entering an `@intel.com` email only checks its format; it does not prove that the person owns that account. The superuser role is selected by typing the configured superuser email, so this client-only login is not secure authentication and must not be used to protect confidential data or administrative actions on an untrusted network. Use corporate SSO or server-side authentication and authorization for production access.

## Questionnaire submission history

- A first-time user's questionnaire starts with every answer set to **No**. It is not counted as submitted until saved.
- Each save creates a separate immutable-style snapshot with all 20 responses, owner, submitter email, timestamp, confidence, evidence, and level override.
- Saving again—even on the same day—adds another submission instead of replacing the earlier record.
- Open **History → Submitted questionnaires → View saved answers** to review previous answers. The archive displays the latest 100 submissions.
- The activity history separately retains the latest 100 login, assessment, project, and user-management events.

These records use browser `localStorage` and are therefore local to that browser/profile. They do not form a shared audit database and may be changed or deleted by someone using that browser profile.

## Add project troubleshooting

Project owners and the superuser can add projects from an owner's project detail popup. Select the owner, choose **+ Add project**, complete the project fields, and choose **Save project**.

If the form does not open on the VM, update the checkout with `git pull origin main`, restart `Start-Dashboard.ps1`, then reload the browser with `Ctrl+F5`.
