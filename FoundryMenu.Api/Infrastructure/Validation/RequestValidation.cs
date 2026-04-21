using FoundryMenu.Api.Contracts;
using FoundryMenu.Api.Models;

namespace FoundryMenu.Api.Infrastructure.Validation;

public static class RequestValidation
{
    public static string? ValidateOrderRequest(CreateOrderRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.CustomerName) || request.CustomerName.Trim().Length < 2)
        {
            return "Customer name is required.";
        }

        if (!PhoneNumberUtility.IsValid(request.PhoneNumber))
        {
            return "A valid South African phone number is required.";
        }

        if (string.IsNullOrWhiteSpace(request.CollectionTime))
        {
            return "Collection time is required.";
        }

        if (request.Items is null || request.Items.Count == 0)
        {
            return "At least one order item is required.";
        }

        if (request.Items.Any(item => item.Quantity <= 0 || item.Quantity > 20))
        {
            return "Each order item must have a quantity between 1 and 20.";
        }

        return null;
    }

    public static string? ValidateCategory(Category category)
    {
        if (string.IsNullOrWhiteSpace(category.Name) || category.Name.Trim().Length < 2)
        {
            return "Category name is required.";
        }

        if (category.DisplayOrder < 1)
        {
            return "Display order must be 1 or greater.";
        }

        return null;
    }

    public static string? ValidateProduct(Product product)
    {
        if (string.IsNullOrWhiteSpace(product.Name) || product.Name.Trim().Length < 2)
        {
            return "Product name is required.";
        }

        if (string.IsNullOrWhiteSpace(product.Description) || product.Description.Trim().Length < 4)
        {
            return "Product description is required.";
        }

        if (product.Price <= 0)
        {
            return "Product price must be greater than zero.";
        }

        if (product.SpecialPrice is <= 0)
        {
            return "Special price must be greater than zero when supplied.";
        }

        if (string.IsNullOrWhiteSpace(product.ImageUrl))
        {
            return "Product image is required.";
        }

        if (product.CategoryId <= 0 || string.IsNullOrWhiteSpace(product.CategoryName))
        {
            return "Product category is required.";
        }

        return null;
    }

    public static string? ValidateBrandSettings(BrandSettings settings)
    {
        if (string.IsNullOrWhiteSpace(settings.Name) || settings.Name.Trim().Length < 2)
        {
            return "Cafe name is required.";
        }

        if (!PhoneNumberUtility.IsValid(settings.PhoneNumber))
        {
            return "A valid South African phone number is required for the cafe profile.";
        }

        if (string.IsNullOrWhiteSpace(settings.Address) || string.IsNullOrWhiteSpace(settings.Neighbourhood))
        {
            return "Address and neighbourhood are required.";
        }

        if (string.IsNullOrWhiteSpace(settings.LogoUrl))
        {
            return "Logo URL is required.";
        }

        if (!IsHexColor(settings.PrimaryColor) || !IsHexColor(settings.AccentColor))
        {
            return "Brand colours must be valid hex values.";
        }

        return null;
    }

    private static bool IsHexColor(string value) =>
        !string.IsNullOrWhiteSpace(value) &&
        value.Length is 7 or 4 &&
        value.StartsWith('#');
}
