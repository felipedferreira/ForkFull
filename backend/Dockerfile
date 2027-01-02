# Local development images for the backend. The build context is the repository root; see compose.yaml.

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS source
WORKDIR /repo
COPY backend/src/ backend/src/

FROM source AS publish
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet publish backend/src/ForkFull.Web/ForkFull.Web.csproj --configuration Release --output /app /p:UseAppHost=false

# Applies the migrations, then stops. The API does not apply them itself.
FROM source AS publish-migrations
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet publish backend/src/ForkFull.Database/ForkFull.Database.csproj --configuration Release --output /app /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS migrations
WORKDIR /app
COPY --from=publish-migrations /app ./
USER $APP_UID
ENTRYPOINT ["dotnet", "ForkFull.Database.dll"]

# Last, so it is the default target.
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS api
WORKDIR /app
COPY --from=publish /app ./
USER $APP_UID
ENTRYPOINT ["dotnet", "ForkFull.Web.dll"]
