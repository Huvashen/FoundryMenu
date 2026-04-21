using FoundryMenu.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Data;

public class FoundryMenuDbContext(DbContextOptions<FoundryMenuDbContext> options) : DbContext(options)
{
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<BrandSettings> BrandSettings => Set<BrandSettings>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<BrandSettings>().Property(settings => settings.Id).ValueGeneratedNever();
        modelBuilder.Entity<Category>().Property(category => category.Id).ValueGeneratedNever();
        modelBuilder.Entity<Product>().Property(product => product.Id).ValueGeneratedNever();
        modelBuilder.Entity<Order>().Property(order => order.Id).ValueGeneratedNever();
        modelBuilder.Entity<Order>()
            .Property(order => order.Status)
            .HasConversion<string>();
        modelBuilder.Entity<Order>()
            .HasMany(order => order.Items)
            .WithOne(item => item.Order!)
            .HasForeignKey(item => item.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
