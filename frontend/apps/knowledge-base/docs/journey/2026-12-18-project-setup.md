---
title: "December 18, 2026: Project setup"
sidebar_label: Project setup
---

The first day of ForkFull.

## What exists now

- A backend shell: ASP.NET Core on .NET 10, organized as a modular monolith
- A ports project and adapter projects for email and file storage, with no real code yet
- A "Coming soon" page in React
- This knowledge base, including the [architecture doc](../architecture.md)

## Choices made

- **Modular monolith:** one application to deploy, with clear boundaries inside it
- **Ports and adapters:** modules don't depend on a particular email or storage provider
- **Tests grouped by type:** unit, integration, architecture and end-to-end
- **One `ForkFull.Ports` project:** simpler than one per port while there are only two
- **Local ports in the 4600s:** to stay clear of common defaults
- **One Bun workspace:** a single install and lock file for the frontend apps
