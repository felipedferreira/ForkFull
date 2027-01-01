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
- Run: `dotnet run --project backend/src/ForkFull.Web --launch-profile https` (https://localhost:4611,
  HTTPS only)
- Try the API: https://localhost:4611/scalar, in Development only unless `Documentation:Enabled` is `true`. The OpenAPI document is at `/openapi/v1.json`.
- Test one category: `dotnet test backend/tests/ForkFull.Unit.Tests`
  (also `Integration`, `Architecture`, `End2End`). Integration tests need Docker running.
- Start the local database and the API: `dotnet run --project backend/src/ForkFull.AppHost` (Docker must be
  running; the AppHost starts PostgreSQL on port 4640, applies each module's pending migrations, then starts the API).
- Run the database, migrations and API in containers: `docker compose up -d --build` (https://localhost:4611), or
  the `Docker Compose` run configuration in Rider. Export the certificate first; see the README.
- Start only the database: `docker compose up -d postgres`. Compose and the AppHost share port 4640 and the
  `forkfull-postgres-data` volume, so run one or the other, not both. Stop it with `docker compose down`.
- Apply pending migrations to the local database (run `dotnet tool restore` first). The app does not apply
  them at startup. Run it once for `Accounts`, as here, and once for `Profiles`, with its project and `ProfilesDbContext`:
  `dotnet ef database update --project backend/src/Modules/Accounts/ForkFull.Accounts --startup-project backend/src/ForkFull.Web --context AccountsDbContext`
- Add a migration to `Accounts`, or to `Profiles` with its project and `ProfilesDbContext` (once per clone, run `dotnet tool restore` first), then make the
  generated migration class `internal`:
  `dotnet ef migrations add <Name> --project backend/src/Modules/Accounts/ForkFull.Accounts --startup-project backend/src/ForkFull.Web --context AccountsDbContext --output-dir Persistence/Migrations`
- Apply, undo or troubleshoot migrations: [the migrations guide](frontend/apps/knowledge-base/docs/migrations.md)

The frontend apps are a Bun workspace. Run `bun install` once, from `frontend/`;
there is one lock file, `frontend/bun.lock`.

From `frontend/`:

- `bun run dev`: web app
- `bun run docs`: knowledge base
- `bun run lint`: Oxlint over every app
- `bun run lint:fix`: fix what can be fixed safely, including import order and unused imports
- `bun run test`: frontend tests (`bun test` is a different runner; do not use it)
- `bun run test:coverage`: tests with a coverage report, also in `apps/forkfull-ui/coverage/index.html`
- `bun run test:watch`: tests in the console, rerun as files change
- `bun run test:ui`: tests in the browser, rerun as files change (http://localhost:4622)
- `bun run check`: lint, type check, test and build; run before committing

Oxlint has one config, `frontend/.oxlintrc.json`, shared by every app. Do not add one per app.
Import order comes from `eslint-plugin-perfectionist`, run by Oxlint: packages first, then local files, each
alphabetical by path. Do not sort by hand; run `bun run lint:fix`.
Lint bans `document` lookups such as `getElementById` and `querySelector`. Reach elements with React refs.

Frontend, from `frontend/apps/forkfull-ui/`:

- Run: `bun run dev` (http://localhost:4620)
- Inspect forms: the palm tree button, bottom right, opens TanStack Devtools (development only)
- Test: `bun run test`, or `bun run test:watch` while working. Vitest, on Node.js; tests are `*.test.ts`
  files next to the code they test. Component tests are `*.test.tsx` and start with `// @vitest-environment jsdom`;
  they render pages with `src/testing/accountPages.tsx`, which places them in the same layout as the app.
- Check: `bun run lint`, `bun run test` and `bun run build`

Knowledge base, from `frontend/apps/knowledge-base/`:

- Run: `bun run start` (http://localhost:4630)
- Check: `bun run lint`, `bun run typecheck` and `bun run build`

CI (`.github/workflows/ci.yml`) builds and tests the backend, and lints, type checks, tests and
builds the frontend, on every pull request and on pushes to `main`. Lint warnings fail it, like errors.
Test coverage is on the run's summary page; it does not fail the run.

## Rules

- A module never references another module's main project, only its `.Contracts` project.
- Modules never reference adapter projects. Only `ForkFull.Web` chooses adapters.
- Each module owns its data. Never query or join another module's tables.
- Database code stays inside the owning module.
- `ForkFull.SharedKernel` holds no ports and no business rules belonging to a single module.
- A port with a separate adapter, or used by several modules, lives in `ForkFull.Ports`.
- Keep module implementation types `internal`. Interfaces and data shapes that features or other modules use live in the
  module's `.Contracts` project, such as `ForkFull.Accounts.Contracts`.
- A feature is a vertical slice in `ForkFull.Web`: `Features/<Module>/<Feature>/` has an `Http/` folder for its endpoint,
  mapper, request and response, and an `Application/` folder for its message, handler, result and rules. Each has its own
  file, a namespace that matches the folder, and is `internal`. `Features/Accounts/Register/` is the example.
- An endpoint only translates between HTTP and the handler, through Mediator. The handler holds the logic and calls the
  modules and ports it needs, through their public interfaces.
- Only `ForkFull.Web` references Mediator (`martinothamar/Mediator`, not MediatR). Modules do not send messages.
- Messages and requests that hold a password are classes, not records: a record's `ToString()` prints every value.
- Delete a project's `Placeholder.cs` once it has real code.
- Local ports are in the 4600s. Do not use common defaults such as 3000 or 8080.

## Design and UX

The UI/UX design lead role is defined once, for every coding agent, in
[`.agents/agents/ui-ux-designer.md`](.agents/agents/ui-ux-designer.md).

- If your tool runs subagents, hand the work to that role as a subagent. Claude Code has it as
  `ui-ux-designer` (`.claude/agents/ui-ux-designer.md`, which only points to the shared file).
- Otherwise, read the shared file and work by it yourself before starting.
- To change the role, edit the shared file, never a tool-specific wrapper.

Use the design lead for:

- Designing or changing a screen, flow, form, table or navigation
- Reviewing or critiquing existing UI or UX
- Colors, typography, spacing, and creating or extending design tokens
- Empty, loading, error and success states
- Accessibility: keyboard, screen reader, contrast, focus management
- UI copy: labels, button text, error messages, empty-state text
- Choosing between UI patterns, such as a modal or a page, tabs or a sidebar

Skip it for backend, data or infrastructure work with no user-facing effect, and for small
mechanical edits where the design is already decided, such as renaming a prop or fixing a typo.

For new UI:

1. Get the design spec first: flow, layout, states, copy and tokens.
2. Implement the spec, including every state and accessibility detail in it.
3. For non-trivial screens, have the design lead review the result before calling it done.

### Design rules

- **Stack:** React, TypeScript and Vite in `frontend/apps/forkfull-ui/`, with TanStack Router for
  routes (defined in `src/router.tsx`) and TanStack Form for forms.
- **Component library:** Radix. Look in this order: a component in `src/components/`, then Radix Themes
  (`@radix-ui/themes`), then Radix Primitives (`radix-ui`), styled with our tokens. Build your own only
  when none fits. Icons come from `@radix-ui/react-icons`.
- **Links to other pages** use the router's `Link` inside Radix: `<Button asChild>` or
  `<Link asChild underline="always">` around it.
- **Design tokens** are CSS custom properties in `frontend/apps/forkfull-ui/src/index.css`.
  Use tokens; never hard-code colors, spacing or font sizes in components.
  Spacing is Radix's scale, `--space-1` to `--space-9`. Do not define a token with a name Radix uses.
- **Radix's look** is changed only in `src/theme/radix.css`, never in a component. A Radix color works only
  once its file is imported at the top of `index.css`.
- **Theming:** light and dark. Design dark mode as its own palette, not by inverting light mode.
- **Brand direction:** warm and friendly, like a home kitchen.
- **Primary users:** home cooks on phones and laptops.
- **Density:** comfortable.

### Non-negotiables

- Accessibility target is WCAG 2.2 AA: visible focus, full keyboard support, 4.5:1 text
  contrast, and never color alone to convey meaning.
- Every screen specifies its empty, loading, error and success states.
- One primary action per view.
- TypeScript with no `any`.
- Reuse existing components and patterns; say so when a new pattern is genuinely needed.
