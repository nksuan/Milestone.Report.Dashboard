<%@ Page Language="C#" ResponseEncoding="UTF-8" %>
<%@ Import Namespace="System.Security.Principal" %>
<%@ Import Namespace="System.DirectoryServices.AccountManagement" %>
<%@ Import Namespace="System" %>
<%@ Import Namespace="System.Linq" %>
<script runat="server">
protected void Page_Load(object sender, EventArgs e)
{
    Response.ContentType = "application/json";
    Response.Cache.SetNoStore();

    IIdentity identity = User != null ? User.Identity : null;
    if (identity == null || !identity.IsAuthenticated)
    {
        Response.StatusCode = 401;
        Response.Write("{\"authenticated\":false,\"email\":\"\",\"name\":\"\"}");
        return;
    }

    string name = identity.Name ?? "";
    string email = "";

    try
    {
        using (var domain = new PrincipalContext(ContextType.Domain))
        {
            var samAccount = name.Contains("\\") ? name.Split('\\').Last() : name;
            using (var user = UserPrincipal.FindByIdentity(domain, samAccount))
            {
                if (user != null)
                {
                    email = user.EmailAddress ?? user.UserPrincipalName ?? "";
                    name = user.DisplayName ?? name;
                }
            }
        }
    }
    catch
    {
        // The identity may still be used when domain directory lookup is unavailable.
    }

    // UPN-style Windows identities can be returned directly as an email fallback.
    if (email.Length == 0 && name.IndexOf('@') >= 0)
        email = name;

    name = name.Replace("\\", "\\\\").Replace("\"", "\\\"");
    email = email.Replace("\\", "\\\\").Replace("\"", "\\\"");

    Response.Write("{\"authenticated\":true,\"email\":\"" + email + "\",\"name\":\"" + name + "\"}");
}
</script>
