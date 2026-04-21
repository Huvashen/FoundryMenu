namespace FoundryMenu.Api.Endpoints;

public static class ApiEndpointRegistration
{
    public static WebApplication MapFoundryMenuEndpoints(this WebApplication app)
    {
        app.MapAuthEndpoints();
        app.MapCatalogEndpoints();
        app.MapOrderEndpoints();
        app.MapCategoryEndpoints();
        app.MapProductEndpoints();
        app.MapUploadEndpoints(app.Environment);

        return app;
    }
}
