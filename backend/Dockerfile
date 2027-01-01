# Local development images for the backend. The build context is the repository root; see compose.yaml.

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS source
WORKDIR /repo
COPY dotnet-tools.json ./
COPY backend/src/ backend/src/

FROM source AS publish
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet publish backend/src/ForkFull.Web/ForkFull.Web.csproj --configuration Release --output /app /p:UseAppHost=false

# One self-running program per module that applies its migrations. The API does not apply them itself.
FROM source AS bundle
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet tool restore && \
    dotnet restore backend/src/ForkFull.Web/ForkFull.Web.csproj && \
    dotnet ef migrations bundle \
        --project backend/src/Modules/Accounts/ForkFull.Accounts \
        --startup-project backend/src/ForkFull.Web \
        --context AccountsDbContext \
        --output /out/migrate-accounts && \
    dotnet ef migrations bundle \
        --project backend/src/Modules/Profiles/ForkFull.Profiles \
        --startup-project backend/src/ForkFull.Web \
        --context ProfilesDbContext \
        --output /out/migrate-profiles

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS migrations
WORKDIR /app
COPY --from=bundle /out/ ./
USER $APP_UID
# Stops at the first failure, so the API does not start on a half-migrated database.
ENTRYPOINT ["sh", "-c", "./migrate-accounts && ./migrate-profiles"]

# Last, so it is the default target.
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS api
WORKDIR /app
COPY --from=publish /app ./
USER $APP_UID
ENTRYPOINT ["dotnet", "ForkFull.Web.dll"]
