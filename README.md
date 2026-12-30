# ForkFull

A social network for cooks. Create your page, organize recipes into your own categories,
follow other cooks, and see their new recipes in your feed.

> **Status:** early setup. The backend can store accounts but has no endpoints, and the sign-up and
> log-in screens are not connected to it. None of the features above work yet.

## Tech stack

- **Backend:** ASP.NET Core on .NET 10, organized as a modular monolith with ports and adapters
- **Database:** PostgreSQL 18, with Entity Framework Core
- **Frontend:** React, TypeScript and Vite, with TanStack Router and TanStack Form
- **Knowledge base:** Docusaurus

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Bun](https://bun.sh)
- [Docker](https://www.docker.com/products/docker-desktop/), for the local database and the integration tests

## Getting started

Clone the repository, then run these from its root.

### Backend

```bash
dotnet build backend/ForkFull.slnx
dotnet run --project backend/src/ForkFull.AppHost
```

The AppHost starts PostgreSQL on port 4640 in Docker, then the API. Keep it running while you work. The
app does not apply migrations at startup, so apply them with the steps in
[Database migrations](frontend/apps/knowledge-base/docs/migrations.md).

The API runs at https://localhost:4611 (HTTPS only) and has no endpoints yet. The Aspire dashboard runs at
https://localhost:4601. Both use the .NET development certificate; trust it once with
`dotnet dev-certs https --trust`.

### Frontend

The apps in `frontend/apps/` form a Bun workspace, so one `bun install` covers them all.

```bash
cd frontend
bun install
bun run dev
```

The web app runs at http://localhost:4620.

To lint, type check, test and build the frontend apps, run `bun run check` from `frontend/`.
`bun run lint:fix` fixes the lint problems that can be fixed safely. The tests need Node.js 22.12 or newer.

### Knowledge base

Needs Node.js 20 or newer as well as Bun.

```bash
cd frontend
bun run docs
```

The knowledge base runs at http://localhost:4630.

## Project structure

```
backend/
  src/
    ForkFull.Web/            the application you run
    ForkFull.SharedKernel/   building blocks shared by modules
    ForkFull.Ports/          interfaces for outside services
    Adapters/                email and file storage
    Modules/                 Accounts, Profiles, Recipes, Follows, Feed
  tests/                     Unit, Integration, Architecture, End2End
frontend/
  package.json               Bun workspace for the apps below
  apps/forkfull-ui/          React app
  apps/knowledge-base/       Docusaurus wiki and journey notes
```

## Documentation

- [Architecture](frontend/apps/knowledge-base/docs/architecture.md)
- [Database migrations](frontend/apps/knowledge-base/docs/migrations.md)
- [AGENTS.md](AGENTS.md): instructions for AI coding agents
- [UI/UX design lead](.agents/agents/ui-ux-designer.md): the design role agents use for UI work

## License

[MIT](LICENSE)
