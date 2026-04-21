using FoundryMenu.Api.Data;
using FoundryMenu.Api.Infrastructure.Auth;
using FoundryMenu.Api.Infrastructure.Validation;
using FoundryMenu.Api.Models;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Endpoints;

public static class CatalogEndpoints
{
    public static IEndpointRouteBuilder MapCatalogEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/catalog", async (FoundryMenuDbContext db) =>
        {
            var brand = await db.BrandSettings.AsNoTracking().OrderBy(entry => entry.Id).FirstAsync();
            var categories = await db.Categories.AsNoTracking().OrderBy(category => category.DisplayOrder).ToListAsync();
            var products = await db.Products.AsNoTracking().OrderBy(product => product.Name).ToListAsync();

            return Results.Ok(new
            {
                brand,
                categories,
                products
            });
        });

        app.MapGet("/api/brand", async (FoundryMenuDbContext db) =>
        {
            var brand = await db.BrandSettings.AsNoTracking().OrderBy(entry => entry.Id).FirstAsync();
            return Results.Ok(brand);
        });

        app.MapPut("/api/brand", async (BrandSettings input, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var brandValidationError = RequestValidation.ValidateBrandSettings(input);
            if (brandValidationError is not null)
            {
                return Results.BadRequest(new { message = brandValidationError });
            }

            var brand = await db.BrandSettings.OrderBy(entry => entry.Id).FirstAsync();
            brand.Name = input.Name.Trim();
            brand.Tagline = input.Tagline.Trim();
            brand.Description = input.Description.Trim();
            brand.ShortStory = input.ShortStory.Trim();
            brand.CollectionWindow = input.CollectionWindow.Trim();
            brand.CollectionPolicy = input.CollectionPolicy.Trim();
            brand.WhatsappLabel = input.WhatsappLabel.Trim();
            brand.PhoneNumber = PhoneNumberUtility.Normalize(input.PhoneNumber);
            brand.Address = input.Address.Trim();
            brand.Neighbourhood = input.Neighbourhood.Trim();
            brand.PickupLeadTime = input.PickupLeadTime.Trim();
            brand.LogoUrl = input.LogoUrl.Trim();
            brand.PrimaryColor = input.PrimaryColor.Trim();
            brand.AccentColor = input.AccentColor.Trim();

            await db.SaveChangesAsync();
            return Results.Ok(brand);
        });

        return app;
    }
}
