using FoundryMenu.Api.Models;
using System.Text.Json;

namespace FoundryMenu.Api.Infrastructure.Parsing;

public static class OrderRequestParsing
{
    public static bool TryReadOrderStatus(JsonElement request, out OrderStatus parsedStatus)
    {
        parsedStatus = default;

        if (!request.TryGetProperty("status", out var statusElement))
        {
            return false;
        }

        if (statusElement.ValueKind == JsonValueKind.String)
        {
            var rawStatus = statusElement.GetString();
            return !string.IsNullOrWhiteSpace(rawStatus)
                && Enum.TryParse(rawStatus, true, out parsedStatus);
        }

        if (statusElement.ValueKind == JsonValueKind.Number && statusElement.TryGetInt32(out var numericStatus))
        {
            if (Enum.IsDefined(typeof(OrderStatus), numericStatus))
            {
                parsedStatus = (OrderStatus)numericStatus;
                return true;
            }
        }

        return false;
    }
}
