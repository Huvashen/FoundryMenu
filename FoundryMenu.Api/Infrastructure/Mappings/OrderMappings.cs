using FoundryMenu.Api.Contracts;
using FoundryMenu.Api.Models;

namespace FoundryMenu.Api.Infrastructure.Mappings;

public static class OrderMappings
{
    public static OrderResponse MapOrder(Order order)
    {
        return new OrderResponse(
            order.Id,
            order.CustomerName,
            order.PhoneNumber,
            order.CollectionTime,
            order.Notes,
            order.Status.ToString(),
            order.TotalAmount,
            order.CreatedAt,
            order.Items
                .Select(item => new OrderItemResponse(
                    item.Id,
                    item.OrderId,
                    item.ProductId,
                    item.ProductName,
                    item.Quantity,
                    item.UnitPrice,
                    item.TotalPrice,
                    item.ImageUrl
                ))
                .ToList()
        );
    }
}
