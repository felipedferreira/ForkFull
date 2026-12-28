# ForkFull

A social network for cooks. Create your page, organize recipes into your own categories,
follow other cooks, and see their new recipes in your feed.

> **Status:** early setup. The backend is an empty modular-monolith shell and the frontend
> is a "Coming soon" page. None of the features above work yet.

## Tech stack

- **Backend:** ASP.NET Core on .NET 10, organized as a modular monolith with ports and adapters
- **Frontend:** React, TypeScript and Vite, with TanStack Router and TanStack Form
- **Knowledge base:** Docusaurus

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Bun](https://bun.sh)

## Getting started

Clone the repository, then run these from its root.

### Backend

```bash
dotnet build backend/ForkFull.slnx
dotnet run --project backend/src/ForkFull.Web
```

The API runs at http://localhost:4610 and has no endpoints yet. Add `--launch-profile https`
to also serve https://localhost:4611.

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
- [AGENTS.md](AGENTS.md): instructions for AI coding agents
- [UI/UX design lead](.agents/agents/ui-ux-designer.md): the design role agents use for UI work

## License

[MIT](LICENSE)
