using FoundryMenu.Api.Services;

namespace FoundryMenu.Api.Infrastructure.Auth;

public static class AdminAuthorization
{
    public static string? ExtractBearerToken(HttpContext httpContext)
    {
        var header = httpContext.Request.Headers.Authorization.ToString();
        return header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase)
            ? header["Bearer ".Length..].Trim()
            : null;
    }

    public static bool EnsureAdmin(HttpContext httpContext, AdminSessionService sessions)
    {
        var token = ExtractBearerToken(httpContext);
        return !string.IsNullOrWhiteSpace(token) && sessions.IsValid(token);
    }
}
