using FoundryMenu.Api.Models;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Data;

public static class DbSeeder
{
    private static readonly string[] LegacyCategoryNames = ["Breakfast", "Bakery", "Coffee", "Lunch", "Cold Drinks"];

    public static async Task SeedAsync(FoundryMenuDbContext dbContext)
    {
        var brand = await dbContext.BrandSettings.OrderBy(entry => entry.Id).FirstOrDefaultAsync();
        if (brand is null)
        {
            dbContext.BrandSettings.Add(CreateBrandSettings());
        }
        else
        {
            ApplyBrandSettings(brand);
        }

        if (!await dbContext.AdminUsers.AnyAsync())
        {
            dbContext.AdminUsers.Add(new AdminUser
            {
                Username = "admin",
                PasswordHash = PasswordHasher.Hash("foundry123"),
                FullName = "Cafe Manager",
                Email = "admin@foundrypark.local",
                PhoneNumber = "084 670 5677"
            });
        }

        var categories = await dbContext.Categories.AsNoTracking().ToListAsync();
        var hasLegacyMenu = categories.Any(category => LegacyCategoryNames.Contains(category.Name));

        if (hasLegacyMenu || categories.Count == 0)
        {
            var existingProducts = await dbContext.Products.ToListAsync();
            var existingCategories = await dbContext.Categories.ToListAsync();

            dbContext.Products.RemoveRange(existingProducts);
            dbContext.Categories.RemoveRange(existingCategories);

            dbContext.Categories.AddRange(CreateCategories());
            dbContext.Products.AddRange(CreateProducts());
        }

        if (!await dbContext.Orders.AnyAsync())
        {
            dbContext.Orders.AddRange(CreateSampleOrders());
        }

        await dbContext.SaveChangesAsync();
    }

    private static BrandSettings CreateBrandSettings()
    {
        var brand = new BrandSettings();
        ApplyBrandSettings(brand);
        brand.Id = 1;
        return brand;
    }

    private static void ApplyBrandSettings(BrandSettings brand)
    {
        brand.Name = "Foundry Park";
        brand.Tagline = "Coffee, cafe deli favourites, daily specials, and easy collection ordering.";
        brand.Description = "A mobile-first menu for Foundry Park customers to browse toasties, rolls, burgers, drinks, chips, and daily specials without scrolling through WhatsApp status uploads.";
        brand.ShortStory = "Foundry Park serves customers looking for quick, affordable favourites and daily curry, pasta, briyani, and bunny specials shared through WhatsApp.";
        brand.CollectionWindow = "Daily service hours managed in store";
        brand.CollectionPolicy = "Orders can be placed online for collection and in-store payment. Delivery availability can still be confirmed directly with the cafe.";
        brand.WhatsappLabel = "Use the WhatsApp link to open the full menu instead of posting multiple status images";
        brand.PhoneNumber = "084 670 5677";
        brand.Address = "18 Tottum Park, Foundry Park";
        brand.Neighbourhood = "Foundry Park, Johannesburg";
        brand.PickupLeadTime = "Most standard orders are ready in 10-20 minutes";
        brand.LogoUrl = "/assets/foundry-park-logo.svg";
        brand.PrimaryColor = "#0b0b0d";
        brand.AccentColor = "#c7a54b";
    }

    private static IEnumerable<Category> CreateCategories()
    {
        return
        [
            new Category { Id = 1, Name = "Toasties", Description = "Quick grilled sandwich favourites.", DisplayOrder = 1, IsActive = true },
            new Category { Id = 2, Name = "Rolls", Description = "Filled rolls and chips combos.", DisplayOrder = 2, IsActive = true },
            new Category { Id = 3, Name = "Beverages", Description = "Hot drinks, coffees, tea, and milkshakes.", DisplayOrder = 3, IsActive = true },
            new Category { Id = 4, Name = "Chips", Description = "Portions of chips and strips combos.", DisplayOrder = 4, IsActive = true },
            new Category { Id = 5, Name = "Burgers", Description = "Mutton and chicken burger options.", DisplayOrder = 5, IsActive = true },
            new Category { Id = 6, Name = "Daily Specials", Description = "Curries, pasta, briyani, bunnies, and platter-style specials.", DisplayOrder = 6, IsActive = true }
        ];
    }

    private static IEnumerable<Product> CreateProducts()
    {
        return
        [
            new Product { Id = 101, Name = "Toasted Cheese", Description = "Classic toasted cheese sandwich.", Price = 25, ImageUrl = "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 102, Name = "Cheese and Tomato Toastie", Description = "Toasted sandwich with cheese and tomato.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1539252554453-80ab65ce3586?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 103, Name = "Cheese and Onion Toastie", Description = "Toasted sandwich with cheese and onion.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1608039755401-742074f0548d?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 104, Name = "Chip and Cheese Toastie", Description = "A local favourite with chips and cheese toasted together.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 105, Name = "Bacon and Cheese Toastie", Description = "Toasted sandwich with bacon and cheese.", Price = 31, ImageUrl = "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 106, Name = "Egg and Cheese Toastie", Description = "Toasted sandwich with egg and cheese.", Price = 31, ImageUrl = "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 107, Name = "Chicken and Mayo Toastie", Description = "Toasted sandwich with chicken and mayo.", Price = 35, ImageUrl = "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 108, Name = "Burger Patty and Cheese Toastie", Description = "Toastie filled with burger patty and cheese.", Price = 40, ImageUrl = "https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 109, Name = "Spicy Chicken Mayo Toastie", Description = "Spicy chicken and mayo toastie.", Price = 40, ImageUrl = "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = false, IsSpecial = true, SpecialPrice = 35 },
            new Product { Id = 110, Name = "Dagwood", Description = "Three slices of bread with egg, burger patty, chips, polony, sauces, tomato, and onion.", Price = 50, ImageUrl = "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=900&q=80", CategoryId = 1, CategoryName = "Toasties", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 111, Name = "Fully Loaded Chip and Cheese Roll", Description = "Chip and cheese roll served plain or spicy.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?auto=format&fit=crop&w=900&q=80", CategoryId = 2, CategoryName = "Rolls", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 112, Name = "Russian Roll", Description = "Classic Russian sausage roll.", Price = 35, ImageUrl = "https://images.unsplash.com/photo-1619740455993-9e612b1af08f?auto=format&fit=crop&w=900&q=80", CategoryId = 2, CategoryName = "Rolls", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 113, Name = "Russian Roll with Chips", Description = "Russian roll served with chips.", Price = 45, ImageUrl = "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80", CategoryId = 2, CategoryName = "Rolls", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 114, Name = "Vienna Roll", Description = "Vienna sausage roll.", Price = 40, ImageUrl = "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80", CategoryId = 2, CategoryName = "Rolls", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 115, Name = "Vienna Roll and Chips", Description = "Vienna sausage roll served with chips.", Price = 50, ImageUrl = "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80", CategoryId = 2, CategoryName = "Rolls", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 116, Name = "Americano Black/White (Regular)", Description = "Available black or white in regular size.", Price = 22, ImageUrl = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 117, Name = "Cappuccino (Regular)", Description = "Cappuccino in regular size.", Price = 29, ImageUrl = "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 118, Name = "Latte (Regular)", Description = "Cafe latte in regular size.", Price = 29, ImageUrl = "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 119, Name = "Espresso", Description = "Single espresso.", Price = 20, ImageUrl = "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 120, Name = "Hot Chocolate", Description = "Rich hot chocolate.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 121, Name = "Ice Coffee", Description = "Cold coffee drink for warmer days.", Price = 40, ImageUrl = "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = true, SpecialPrice = 35 },
            new Product { Id = 122, Name = "Double Thick Milkshake", Description = "Thick milkshake.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 123, Name = "Tea", Description = "Simple tea service.", Price = 10, ImageUrl = "https://images.unsplash.com/photo-1597318039575-7b843f66092b?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 124, Name = "Small Chips", Description = "Small portion of chips.", Price = 15, ImageUrl = "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=80", CategoryId = 4, CategoryName = "Chips", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 125, Name = "Large Chips", Description = "Large portion of chips.", Price = 30, ImageUrl = "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=80", CategoryId = 4, CategoryName = "Chips", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 126, Name = "Chicken Strips and Chips", Description = "Chicken strips served with chips.", Price = 50, ImageUrl = "https://images.unsplash.com/photo-1562967916-eb82221dfb92?auto=format&fit=crop&w=900&q=80", CategoryId = 4, CategoryName = "Chips", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 127, Name = "Mutton or Chicken Burger", Description = "Choice of mutton or chicken burger.", Price = 35, ImageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80", CategoryId = 5, CategoryName = "Burgers", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 128, Name = "Mutton or Chicken Burger with Chips", Description = "Choice of mutton or chicken burger served with chips.", Price = 50, ImageUrl = "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80", CategoryId = 5, CategoryName = "Burgers", IsAvailable = true, IsFeatured = true, IsSpecial = false },
            new Product { Id = 129, Name = "Double Mutton Burger", Description = "Double mutton burger.", Price = 80, ImageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80", CategoryId = 5, CategoryName = "Burgers", IsAvailable = true, IsFeatured = false, IsSpecial = true, SpecialPrice = 75 },
            new Product { Id = 130, Name = "Daily Curry Special", Description = "Rotating curry special published daily by the cafe.", Price = 70, ImageUrl = "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80", CategoryId = 6, CategoryName = "Daily Specials", IsAvailable = true, IsFeatured = true, IsSpecial = true, SpecialPrice = 65 },
            new Product { Id = 131, Name = "Daily Pasta Special", Description = "Chef's pasta special for the day.", Price = 60, ImageUrl = "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80", CategoryId = 6, CategoryName = "Daily Specials", IsAvailable = true, IsFeatured = false, IsSpecial = true, SpecialPrice = 55 },
            new Product { Id = 132, Name = "Briyani Special", Description = "Daily briyani offering when available.", Price = 75, ImageUrl = "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80", CategoryId = 6, CategoryName = "Daily Specials", IsAvailable = true, IsFeatured = false, IsSpecial = true, SpecialPrice = 70 },
            new Product { Id = 133, Name = "Bunny Chow Special", Description = "Bunny special published when available.", Price = 65, ImageUrl = "https://images.unsplash.com/photo-1676300185161-f0d2fcb2dc8f?auto=format&fit=crop&w=900&q=80", CategoryId = 6, CategoryName = "Daily Specials", IsAvailable = true, IsFeatured = false, IsSpecial = true, SpecialPrice = 60 },
            new Product { Id = 134, Name = "Personalised Platter", Description = "Platters available on request with options like samoosas, chicken moons, sandwiches, wings, and chicken strips. Contact the cafe directly for pricing.", Price = 0, ImageUrl = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80", CategoryId = 6, CategoryName = "Daily Specials", IsAvailable = false, IsFeatured = false, IsSpecial = false },
            new Product { Id = 135, Name = "Americano Black/White (Large)", Description = "Available black or white in large size.", Price = 25, ImageUrl = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 136, Name = "Cappuccino (Large)", Description = "Cappuccino in large size.", Price = 35, ImageUrl = "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 137, Name = "Latte (Large)", Description = "Cafe latte in large size.", Price = 35, ImageUrl = "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 138, Name = "Hot Chocolate (Large)", Description = "Rich hot chocolate in large size.", Price = 35, ImageUrl = "https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false },
            new Product { Id = 139, Name = "Ice Coffee (Large)", Description = "Cold coffee drink in large size.", Price = 45, ImageUrl = "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80", CategoryId = 3, CategoryName = "Beverages", IsAvailable = true, IsFeatured = false, IsSpecial = false }
        ];
    }

    private static IEnumerable<Order> CreateSampleOrders()
    {
        return
        [
            new Order
            {
                Id = 2401,
                CustomerName = "Anele Mokoena",
                PhoneNumber = "+27 82 555 0101",
                CollectionTime = "12:30",
                Notes = "Please make the toastie extra toasted.",
                Status = OrderStatus.Preparing,
                TotalAmount = 65,
                CreatedAt = DateTime.UtcNow.AddHours(-2),
                Items =
                [
                    new OrderItem { ProductId = 109, ProductName = "Spicy Chicken Mayo Toastie", Quantity = 1, UnitPrice = 35, TotalPrice = 35, ImageUrl = "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80" },
                    new OrderItem { ProductId = 124, ProductName = "Small Chips", Quantity = 1, UnitPrice = 15, TotalPrice = 15, ImageUrl = "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=80" },
                    new OrderItem { ProductId = 123, ProductName = "Tea", Quantity = 1, UnitPrice = 10, TotalPrice = 10, ImageUrl = "https://images.unsplash.com/photo-1597318039575-7b843f66092b?auto=format&fit=crop&w=900&q=80" }
                ]
            },
            new Order
            {
                Id = 2402,
                CustomerName = "Lerato Nkosi",
                PhoneNumber = "+27 82 555 0102",
                CollectionTime = "13:15",
                Notes = "Burger with chips, no tomato.",
                Status = OrderStatus.Confirmed,
                TotalAmount = 85,
                CreatedAt = DateTime.UtcNow.AddMinutes(-65),
                Items =
                [
                    new OrderItem { ProductId = 128, ProductName = "Mutton or Chicken Burger with Chips", Quantity = 1, UnitPrice = 50, TotalPrice = 50, ImageUrl = "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80" },
                    new OrderItem { ProductId = 121, ProductName = "Ice Coffee", Quantity = 1, UnitPrice = 35, TotalPrice = 35, ImageUrl = "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80" }
                ]
            }
        ];
    }
}
