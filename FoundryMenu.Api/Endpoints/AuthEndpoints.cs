using FoundryMenu.Api.Contracts;
using FoundryMenu.Api.Data;
using FoundryMenu.Api.Infrastructure.Auth;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Endpoints;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/auth/login", async (LoginRequest request, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            var username = request.Username.Trim().ToLowerInvariant();
            var admin = await db.AdminUsers.FirstOrDefaultAsync(user => user.Username == username);

            if (admin is null || !PasswordHasher.Verify(request.Password, admin.PasswordHash))
            {
                return Results.Unauthorized();
            }

            var token = sessions.CreateSession(admin.Id);

            return Results.Ok(new
            {
                token,
                user = new
                {
                    id = admin.Id,
                    fullName = admin.FullName,
                    email = admin.Email,
                    phoneNumber = admin.PhoneNumber,
                    role = "Admin"
                }
            });
        });

        app.MapPost("/api/auth/logout", (HttpContext httpContext, AdminSessionService sessions) =>
        {
            var token = AdminAuthorization.ExtractBearerToken(httpContext);
            if (!string.IsNullOrWhiteSpace(token))
            {
                sessions.RemoveSession(token);
            }

            return Results.NoContent();
        });

        app.MapGet("/api/auth/me", async (HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var admin = await db.AdminUsers.AsNoTracking().OrderBy(user => user.Id).FirstOrDefaultAsync();
            return admin is null
                ? Results.Unauthorized()
                : Results.Ok(new
                {
                    id = admin.Id,
                    fullName = admin.FullName,
                    email = admin.Email,
                    phoneNumber = admin.PhoneNumber,
                    role = "Admin"
                });
        });

        return app;
    }
}
