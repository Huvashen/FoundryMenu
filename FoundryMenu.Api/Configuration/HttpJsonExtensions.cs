using System.Text.Json;
using System.Text.Json.Serialization;

namespace FoundryMenu.Api.Configuration;

public static class HttpJsonExtensions
{
    public static IServiceCollection AddFoundryMenuJson(this IServiceCollection services)
    {
        services.ConfigureHttpJsonOptions(options =>
        {
            options.SerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
            options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
            options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
        });

        return services;
    }
}
