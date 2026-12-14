# RPE PG AI Adoption Dashboard

Local preview: `http://localhost:3000/`

VM team URL through IIS and Windows SSO:

- `http://nsuan-ilpg01.gar.corp.intel.com/`

`http://nsuan-ilpg01.gar.corp.intel.com:3000/` is only the Python backend address and does not provide Windows SSO.

Deployment instructions:

- `VM-DEPLOYMENT.md`
- `Setup-IIS-SSO.ps1`
- `Start-DashboardBackend.ps1`
- `api/me.aspx`

IIS must perform Windows authentication and reverse-proxy application traffic to `127.0.0.1:3000`.
