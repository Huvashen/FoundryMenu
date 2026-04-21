using FoundryMenu.Api.Data;
using FoundryMenu.Api.Infrastructure.Auth;
using FoundryMenu.Api.Infrastructure.Validation;
using FoundryMenu.Api.Models;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Endpoints;

public static class CategoryEndpoints
{
    public static IEndpointRouteBuilder MapCategoryEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/categories", async (Category input, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var categoryValidationError = RequestValidation.ValidateCategory(input);
            if (categoryValidationError is not null)
            {
                return Results.BadRequest(new { message = categoryValidationError });
            }

            input.Id = await db.Categories.AnyAsync() ? await db.Categories.MaxAsync(category => category.Id) + 1 : 1;
            input.Name = input.Name.Trim();
            input.Description = string.IsNullOrWhiteSpace(input.Description) ? null : input.Description.Trim();
            db.Categories.Add(input);
            await db.SaveChangesAsync();
            return Results.Ok(input);
        });

        app.MapPut("/api/categories/{id:int}", async (int id, Category input, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var categoryValidationError = RequestValidation.ValidateCategory(input);
            if (categoryValidationError is not null)
            {
                return Results.BadRequest(new { message = categoryValidationError });
            }

            var category = await db.Categories.FirstOrDefaultAsync(entry => entry.Id == id);
            if (category is null)
            {
                return Results.NotFound();
            }

            category.Name = input.Name.Trim();
            category.Description = string.IsNullOrWhiteSpace(input.Description) ? null : input.Description.Trim();
            category.DisplayOrder = input.DisplayOrder;
            category.IsActive = input.IsActive;
            await db.SaveChangesAsync();
            return Results.Ok(category);
        });

        return app;
    }
}
