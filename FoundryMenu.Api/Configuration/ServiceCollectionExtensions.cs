using FoundryMenu.Api.Data;
using FoundryMenu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace FoundryMenu.Api.Configuration;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddFoundryMenuServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<FoundryMenuDbContext>(options =>
            options.UseSqlite(configuration.GetConnectionString("FoundryMenu")));

        services.AddSingleton(_ =>
            new AdminSessionService(
                configuration["Auth:SigningKey"] ?? "FoundryMenu-Admin-Signing-Key-Replace-For-Production-2026",
                TimeSpan.FromHours(12)));

        services.AddCors(options =>
        {
            options.AddPolicy("frontend", policy =>
            {
                policy
                    .WithOrigins("http://localhost:4200")
                    .AllowAnyHeader()
                    .AllowAnyMethod();
            });
        });

        return services;
    }
}
