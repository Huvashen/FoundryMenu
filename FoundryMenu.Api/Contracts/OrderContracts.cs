namespace FoundryMenu.Api.Contracts;

public record CreateOrderRequest(string CustomerName, string PhoneNumber, string CollectionTime, string? Notes, List<CreateOrderItemRequest> Items);
public record CreateOrderItemRequest(int ProductId, string ProductName, int Quantity, decimal UnitPrice, decimal TotalPrice, string? ImageUrl);
public record LookupOrderRequest(int OrderId, string PhoneNumber);
public record OrderResponse(int Id, string CustomerName, string PhoneNumber, string CollectionTime, string? Notes, string Status, decimal TotalAmount, DateTime CreatedAt, List<OrderItemResponse> Items);
public record OrderItemResponse(int Id, int OrderId, int ProductId, string ProductName, int Quantity, decimal UnitPrice, decimal TotalPrice, string? ImageUrl);
