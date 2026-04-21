using FoundryMenu.Api.Configuration;
using FoundryMenu.Api.Endpoints;
using Microsoft.AspNetCore.Builder;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Logging.AddConsole();

builder.Services
    .AddFoundryMenuServices(builder.Configuration)
    .AddFoundryMenuJson();

var app = builder.Build();

await app.InitializeFoundryMenuAsync();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapFoundryMenuEndpoints();
app.MapFallbackToFile("/index.html");

app.Run();
