# ForkFull

A social network for cooks: each cook has a page, organizes recipes into categories,
follows other cooks and sees their new recipes in a feed.

Read [the architecture doc](frontend/apps/knowledge-base/docs/architecture.md) before adding projects, references or modules.

## Layout

- `backend/`: ASP.NET Core on .NET 10, a modular monolith (`ForkFull.slnx`)
- `frontend/apps/forkfull-ui/`: React, TypeScript and Vite, using Bun
- `frontend/apps/knowledge-base/`: Docusaurus wiki: architecture and journey notes, using Bun

## Commands

Backend, from the repo root:

- Build: `dotnet build backend/ForkFull.slnx`
- Run: `dotnet run --project backend/src/ForkFull.Web` (http://localhost:4610;
  add `--launch-profile https` for https://localhost:4611 as well)
- Test one category: `dotnet test backend/tests/ForkFull.Unit.Tests`
  (also `Integration`, `Architecture`, `End2End`)

The frontend apps are a Bun workspace. Run `bun install` once, from `frontend/`;
there is one lock file, `frontend/bun.lock`.

From `frontend/`:

- `bun run dev`: web app
- `bun run docs`: knowledge base
- `bun run check`: lint, type check and build; run before committing

Frontend, from `frontend/apps/forkfull-ui/`:

- Run: `bun run dev` (http://localhost:4620)
- Check: `bun run lint` and `bun run build`

Knowledge base, from `frontend/apps/knowledge-base/`:

- Run: `bun run start` (http://localhost:4630)
- Check: `bun run typecheck` and `bun run build`

CI (`.github/workflows/ci.yml`) builds and tests the backend and runs `bun run check` on every
pull request and on pushes to `main`.

## Rules

- A module never references another module's main project, only its `.Contracts` project.
- Modules never reference adapter projects. Only `ForkFull.Web` chooses adapters.
- Each module owns its data. Never query or join another module's tables.
- Database code stays inside the owning module.
- `ForkFull.SharedKernel` holds no ports and no business rules belonging to a single module.
- A port with a separate adapter, or used by several modules, lives in `ForkFull.Ports`.
- Keep module implementation types `internal`.
- Delete a project's `Placeholder.cs` once it has real code.
- Local ports are in the 4600s. Do not use common defaults such as 3000 or 8080.
