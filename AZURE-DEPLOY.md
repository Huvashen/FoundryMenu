# Azure Deployment

This project is set up to deploy as a single Azure App Service:

- Angular frontend is built and copied into `FoundryMenu.Api/wwwroot`
- ASP.NET Core API serves both the API routes and the frontend

## Recommended Azure setup

- App Service: Linux or Windows `.NET`
- Plan: Basic or higher for production use
- Database: current setup uses SQLite

SQLite note:
- For a simple single-instance launch, SQLite can work
- Do not scale out to multiple instances while using SQLite
- Longer term, move to Azure SQL

## 1. Build the deployment package

From the repo root:

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu
powershell -ExecutionPolicy Bypass -File .\scripts\publish-azure.ps1
```

This creates a publish-ready folder at:

`artifacts\azure-publish`

## 2. Create Azure App Service

In Azure Portal:

1. Create a new **Web App**
2. Publish: **Code**
3. Runtime stack: **.NET**
4. Operating system: **Linux** or **Windows**
5. Choose a paid App Service plan for production

## 3. Configure app settings

In Azure Portal for the App Service:

- Go to **Settings > Environment variables**
- Add:

`Auth__SigningKey`

Set this to a strong secret value.

Optional:

`ConnectionStrings__FoundryMenu`

If you want to keep SQLite in a persistent location, set:

For Linux:

`Data Source=/home/site/wwwroot/foundry-menu.db`

For Windows:

`Data Source=D:\\home\\site\\wwwroot\\foundry-menu.db`

If omitted, the app uses the bundled relative SQLite path.

## 4. Deploy the published files

Use any of these:

- Azure App Service VS Code extension
- Azure CLI zip deploy
- Visual Studio publish

If using zip deploy:

1. Zip the contents of `artifacts\azure-publish`
2. Deploy that zip to the Web App

## 5. First startup

On first launch the app will:

- create the SQLite database if needed
- apply EF Core migrations
- seed initial data

## 6. Important production note

If you later want stronger production reliability:

- move from SQLite to Azure SQL
- keep the same App Service host

That is the clean upgrade path from this deployment.
