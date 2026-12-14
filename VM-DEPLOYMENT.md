# Host the dashboard on a Windows VM with automatic Windows SSO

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

1. Copy this folder to the VM, for example `C:\inetpub\wwwroot\AI-Adoption-Dashboard`.
2. Open elevated PowerShell.
3. Run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\Setup-IIS-SSO.ps1 -SiteName "AI-Adoption-Dashboard" -Hostname "ai-adoption-dashboard.corp.intel.com" -CertificateThumbprint "YOUR-CERTIFICATE-THUMBPRINT"
```

4. Run `iisreset`.
5. Open the HTTPS URL.

If HTTP is sufficient for initial testing, omit `-CertificateThumbprint`. HTTPS and a certificate are strongly recommended for production.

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
