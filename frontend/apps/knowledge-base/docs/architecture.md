---
sidebar_position: 3
---

# ForkFull architecture

## Current state

Two modules have code, and both store their data in PostgreSQL: `Accounts`, with ASP.NET Core Identity, and
`Profiles`, which holds cooks' names. The API has one feature, registering an account, with unit and integration tests. The other
modules, the ports and the adapters are still empty projects. The frontend has a landing page and
[authentication screens](authentication/overview.md) that are not connected to the backend, alongside this knowledge base.
The rest of this document describes how the code is meant to be built.

## Modular monolith

The backend deploys as one application, `ForkFull.Web`, split into modules. Modules own data and the rules
that protect it. Features, such as registering, are [slices in `Web`](#features) that use them.

| Module | Responsibility | Has Contracts |
|---|---|---|
| Accounts | Accounts, passwords and lockout, for sign-up and login | Yes |
| Profiles | A cook's public page: first and last name now; cuisines, bio and photo later | Yes |
| Recipes | Recipes, ingredients and each cook's categories | Yes |
| Follows | Who follows whom | Yes |
| Feed | New recipes from followed cooks; stores nothing | No |

A `.Contracts` project is a module's public door: the interfaces and data shapes that features in `Web` and
other modules may use. `Accounts.Contracts`, for example, holds `IAccountStore` and `CreateAccountResult`. The
module's main project then has one public type, the class that registers it, such as `AccountsModule`.
Add a `.Contracts` project only when something outside the module needs to call in.

## Features

Each feature is a vertical slice: one folder in `ForkFull.Web` with everything it needs, such as
`Features/Accounts/Register/`. Its `Http/` folder holds the endpoint, mapper, request and response. Its
`Application/` folder holds the message, handler, result and rules.

```mermaid
flowchart LR
    Client -->|HTTP| Endpoint
    subgraph Web[ForkFull.Web, one slice]
        Endpoint -->|message, through Mediator| Handler
    end
    Handler -->|public interface| Module[Module.Contracts or port]
```

- **The endpoint** turns a request into a message, and the handler's result into a response. It holds no logic.
- **The handler** holds the feature's logic and calls the modules and ports it needs.
- **A module** offers a public interface in its `.Contracts` project, such as `IAccountStore`, and keeps its types and
  database private.
- **A handler that saves in two modules** makes two separate saves for now, so the first is kept if the second fails.
  `RegisterHandler` does this. A unit of work that covers both is planned.

[Mediator](https://github.com/martinothamar/Mediator) generates the code that finds the handler, when the project is
built. Only `Web` references it. Its generated code could not use `internal` handlers in another project.

## Backend diagram

An arrow from A to B means A has a project reference to B. To keep it readable, arrows to
`SharedKernel` are left out: every module references it.

```mermaid
flowchart TB
    AppHost[ForkFull.AppHost] -. launches by path .-> Web[ForkFull.Web]
    AppHost -. launches by path .-> Database[ForkFull.Database]

    subgraph Modules
        Feed
        subgraph AccountsModule[Accounts]
            Accounts --> AccountsContracts[Accounts.Contracts]
        end
        subgraph FollowsModule[Follows]
            Follows --> FollowsContracts[Follows.Contracts]
        end
        subgraph ProfilesModule[Profiles]
            Profiles --> ProfilesContracts[Profiles.Contracts]
        end
        subgraph RecipesModule[Recipes]
            Recipes --> RecipesContracts[Recipes.Contracts]
        end
    end

    subgraph Adapters
        Email[Adapters.Email]
        FileStorage[Adapters.FileStorage]
    end

    PortsProject[ForkFull.Ports]

    SharedKernel[ForkFull.SharedKernel]

    Web --> Accounts & Feed & Follows & Profiles & Recipes
    Web --> Email & FileStorage
    Database --> Accounts & Profiles
    Email --> PortsProject
    FileStorage --> PortsProject

    Feed --> FollowsContracts & ProfilesContracts & RecipesContracts
```

Test projects:

| Project | References |
|---|---|
| `ForkFull.Unit.Tests` | The five modules and `ForkFull.Web` |
| `ForkFull.Integration.Tests` | `ForkFull.Web` and `ForkFull.Database` |
| `ForkFull.Architecture.Tests` | `ForkFull.Web` |
| `ForkFull.End2End.Tests` | None |

Update this diagram when you add a project or change a reference.

## Project references

- `AppHost` (the local Aspire orchestrator, run from Rider or `dotnet run`) has no project reference to
  `Web` or `Database`: it launches them by file path.
- `Web` references the five modules and both adapters. It gets each module's `Contracts` through the module.
- `Database` references the modules that have tables: `Accounts` and `Profiles`. Nothing but tests references it.
- Every module references `SharedKernel`.
- Each adapter references `ForkFull.Ports`.
- A module references `ForkFull.Ports` only when it needs a port. None do yet.
- `Accounts`, `Profiles`, `Recipes` and `Follows` reference their own `Contracts`.
- `Feed` references the `Contracts` of `Profiles`, `Recipes` and `Follows`.

## Ports and adapters

A port is an interface for something the application needs. An adapter implements it
with a specific technology, and `Web` registers which adapter to use.

- A port needed by one module lives in that module's `Ports/` folder.
- A port that has an adapter in `src/Adapters/`, or is used by several modules, lives in
  `ForkFull.Ports`.
- `SharedKernel` holds domain building blocks only, not ports.
- Email and file storage adapters are separate projects under `src/Adapters/`.
- Database adapters live inside the owning module. Its entities are `internal`.
- Migrations live in `ForkFull.Database`, one set for every module. It is the only other project, besides tests, that sees
  the modules' internal types, and it only creates tables. Foreign keys between modules, such as a profile's link to its
  account, are declared there too, so the modules still do not reference each other. See [Database migrations](migrations.md).

Add ports for things outside the application, not for every class.

## Feed

Feed asks Follows who the user follows, asks Recipes for their newest recipes and asks
Profiles for names and photos. It reads on request; there are no events or stored feed entries.

## Tests

| Project | Purpose |
|---|---|
| `ForkFull.Unit.Tests` | One rule or class, no database or web server |
| `ForkFull.Integration.Tests` | Parts working together, including a real test database |
| `ForkFull.Architecture.Tests` | Module boundary rules |
| `ForkFull.End2End.Tests` | Whole user journeys against the running app |
