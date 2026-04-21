# Running The App

## Repo Root

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu
```

## Easiest Option

Run the frontend from the Angular app folder:

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu\foundryMenu-app
npm start
```

This starts the frontend and checks the backend for you.

## Recommended Local Development

Use two terminals.

### Terminal 1: Backend

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu
dotnet run --project .\FoundryMenu.Api\FoundryMenu.Api.csproj --launch-profile http
```

Backend runs on:

`http://localhost:5140`

### Terminal 2: Frontend

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu\foundryMenu-app
ng serve --proxy-config proxy.conf.json
```

Frontend runs on:

`http://localhost:4200`

## Admin Login

Admin portal:

`http://localhost:4200/admin/login`

Demo credentials:

- Username: `admin`
- Password: `foundry123`

## If Something Is Already Running

If the backend is already running manually, you can still use:

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu\foundryMenu-app
npm start
```

## If Status Changes Or API Updates Do Not Reflect

Restart the backend:

```powershell
cd C:\Users\gramani.huvashen\FoundryMenu\FoundryMenu
dotnet run --project .\FoundryMenu.Api\FoundryMenu.Api.csproj --launch-profile http
```

Then refresh the browser and log into admin again if needed.
