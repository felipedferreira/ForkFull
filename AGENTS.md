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

- **Stack:** React, TypeScript and Vite in `frontend/apps/forkfull-ui/`.
- **Component library:** none. Build small, reusable components in the app and reuse them
  before writing new ones.
- **Design tokens** are CSS custom properties in `frontend/apps/forkfull-ui/src/index.css`.
  Use tokens; never hard-code colors, spacing or font sizes in components.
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
