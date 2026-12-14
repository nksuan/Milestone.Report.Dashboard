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
