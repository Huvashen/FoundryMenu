using FoundryMenu.Api.Infrastructure.Auth;
using FoundryMenu.Api.Services;

namespace FoundryMenu.Api.Endpoints;

public static class UploadEndpoints
{
    public static IEndpointRouteBuilder MapUploadEndpoints(this IEndpointRouteBuilder app, IWebHostEnvironment environment)
    {
        app.MapPost("/api/uploads/images", async (HttpContext httpContext, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var form = await httpContext.Request.ReadFormAsync();
            var file = form.Files["image"];
            if (file is null || file.Length == 0)
            {
                return Results.BadRequest(new { message = "Image file is required." });
            }

            if (file.Length > 5 * 1024 * 1024)
            {
                return Results.BadRequest(new { message = "Images must be smaller than 5MB." });
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            if (!allowedExtensions.Contains(extension))
            {
                return Results.BadRequest(new { message = "Only JPG, PNG, and WebP images are allowed." });
            }

            var uploadsPath = Path.Combine(environment.ContentRootPath, "uploads");
            var fileName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(uploadsPath, fileName);

            await using var stream = File.Create(filePath);
            await file.CopyToAsync(stream);

            return Results.Ok(new
            {
                imageUrl = $"/uploads/{fileName}"
            });
        });

        return app;
    }
}
