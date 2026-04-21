using FoundryMenu.Api.Data;
using FoundryMenu.Api.Infrastructure.Auth;
using FoundryMenu.Api.Infrastructure.Validation;
using FoundryMenu.Api.Models;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Endpoints;

public static class ProductEndpoints
{
    public static IEndpointRouteBuilder MapProductEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/products", async (Product input, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var productValidationError = RequestValidation.ValidateProduct(input);
            if (productValidationError is not null)
            {
                return Results.BadRequest(new { message = productValidationError });
            }

            input.Id = await db.Products.AnyAsync() ? await db.Products.MaxAsync(product => product.Id) + 1 : 101;
            input.Name = input.Name.Trim();
            input.Description = input.Description.Trim();
            input.ImageUrl = input.ImageUrl.Trim();
            input.CategoryName = input.CategoryName.Trim();
            db.Products.Add(input);
            await db.SaveChangesAsync();
            return Results.Ok(input);
        });

        app.MapPut("/api/products/{id:int}", async (int id, Product input, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var productValidationError = RequestValidation.ValidateProduct(input);
            if (productValidationError is not null)
            {
                return Results.BadRequest(new { message = productValidationError });
            }

            var product = await db.Products.FirstOrDefaultAsync(entry => entry.Id == id);
            if (product is null)
            {
                return Results.NotFound();
            }

            product.Name = input.Name.Trim();
            product.Description = input.Description.Trim();
            product.Price = input.Price;
            product.ImageUrl = input.ImageUrl.Trim();
            product.CategoryId = input.CategoryId;
            product.CategoryName = input.CategoryName.Trim();
            product.IsAvailable = input.IsAvailable;
            product.IsFeatured = input.IsFeatured;
            product.IsSpecial = input.IsSpecial;
            product.SpecialPrice = input.SpecialPrice;
            await db.SaveChangesAsync();
            return Results.Ok(product);
        });

        app.MapDelete("/api/products/{id:int}", async (int id, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var product = await db.Products.FirstOrDefaultAsync(entry => entry.Id == id);
            if (product is null)
            {
                return Results.NotFound();
            }

            db.Products.Remove(product);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        return app;
    }
}
