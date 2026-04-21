using FoundryMenu.Api.Contracts;
using FoundryMenu.Api.Data;
using FoundryMenu.Api.Infrastructure.Auth;
using FoundryMenu.Api.Infrastructure.Mappings;
using FoundryMenu.Api.Infrastructure.Parsing;
using FoundryMenu.Api.Infrastructure.Validation;
using FoundryMenu.Api.Models;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace FoundryMenu.Api.Endpoints;

public static class OrderEndpoints
{
    public static IEndpointRouteBuilder MapOrderEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/orders", async (HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions, string? scope) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            var normalizedScope = scope?.Trim().ToLowerInvariant();
            var query = db.Orders
                .AsNoTracking()
                .Include(order => order.Items)
                .AsQueryable();

            query = normalizedScope switch
            {
                "active" => query.Where(order => order.Status != OrderStatus.Collected && order.Status != OrderStatus.Cancelled),
                "history" => query.Where(order => order.Status == OrderStatus.Collected || order.Status == OrderStatus.Cancelled),
                _ => query
            };

            var orders = await query
                .OrderByDescending(order => order.CreatedAt)
                .ToListAsync();

            return Results.Ok(orders.Select(OrderMappings.MapOrder));
        });

        app.MapGet("/api/orders/{id:int}", async (int id, FoundryMenuDbContext db) =>
        {
            var order = await db.Orders
                .AsNoTracking()
                .Include(entry => entry.Items)
                .FirstOrDefaultAsync(entry => entry.Id == id);

            return order is null ? Results.NotFound() : Results.Ok(OrderMappings.MapOrder(order));
        });

        app.MapPost("/api/orders/lookup", async (LookupOrderRequest request, FoundryMenuDbContext db) =>
        {
            var normalizedPhone = PhoneNumberUtility.Normalize(request.PhoneNumber);

            if (request.OrderId <= 0 || !PhoneNumberUtility.IsValid(normalizedPhone))
            {
                return Results.BadRequest(new { message = "A valid order reference and South African phone number are required." });
            }

            var order = await db.Orders
                .AsNoTracking()
                .Include(entry => entry.Items)
                .FirstOrDefaultAsync(entry => entry.Id == request.OrderId && entry.PhoneNumber == normalizedPhone);

            return order is null ? Results.NotFound() : Results.Ok(OrderMappings.MapOrder(order));
        });

        app.MapPost("/api/orders", async (CreateOrderRequest request, FoundryMenuDbContext db) =>
        {
            var orderValidationError = RequestValidation.ValidateOrderRequest(request);
            if (orderValidationError is not null)
            {
                return Results.BadRequest(new { message = orderValidationError });
            }

            var requestedProductIds = request.Items.Select(item => item.ProductId).Distinct().ToList();
            var availableProducts = await db.Products
                .AsNoTracking()
                .Where(product => requestedProductIds.Contains(product.Id) && product.IsAvailable)
                .ToListAsync();

            if (availableProducts.Count != requestedProductIds.Count)
            {
                return Results.BadRequest(new { message = "One or more selected items are no longer available." });
            }

            var productsById = availableProducts.ToDictionary(product => product.Id);
            var nextId = await db.Orders.AnyAsync() ? await db.Orders.MaxAsync(order => order.Id) + 1 : 2400;
            var orderItems = request.Items.Select(item =>
            {
                var product = productsById[item.ProductId];
                var effectivePrice = product.SpecialPrice ?? product.Price;

                return new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Quantity = item.Quantity,
                    UnitPrice = effectivePrice,
                    TotalPrice = effectivePrice * item.Quantity,
                    ImageUrl = product.ImageUrl
                };
            }).ToList();

            var order = new Order
            {
                Id = nextId,
                CustomerName = request.CustomerName.Trim(),
                PhoneNumber = PhoneNumberUtility.Normalize(request.PhoneNumber),
                CollectionTime = request.CollectionTime.Trim(),
                Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
                Status = OrderStatus.Pending,
                TotalAmount = orderItems.Sum(item => item.TotalPrice),
                CreatedAt = DateTime.UtcNow,
                Items = orderItems
            };

            db.Orders.Add(order);
            await db.SaveChangesAsync();
            return Results.Ok(OrderMappings.MapOrder(order));
        });

        app.MapPatch("/api/orders/{id:int}/status", async (int id, JsonElement request, HttpContext httpContext, FoundryMenuDbContext db, AdminSessionService sessions) =>
        {
            if (!AdminAuthorization.EnsureAdmin(httpContext, sessions))
            {
                return Results.Unauthorized();
            }

            if (!OrderRequestParsing.TryReadOrderStatus(request, out var parsedStatus))
            {
                return Results.BadRequest(new { message = "Invalid order status supplied." });
            }

            var order = await db.Orders.FirstOrDefaultAsync(entry => entry.Id == id);
            if (order is null)
            {
                return Results.NotFound();
            }

            order.Status = parsedStatus;
            await db.SaveChangesAsync();

            var updatedOrder = await db.Orders
                .AsNoTracking()
                .Include(entry => entry.Items)
                .FirstAsync(entry => entry.Id == id);

            return Results.Ok(OrderMappings.MapOrder(updatedOrder));
        });

        return app;
    }
}
