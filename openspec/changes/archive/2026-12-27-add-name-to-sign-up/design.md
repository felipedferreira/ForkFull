# Design

## Context

See proposal.md for why. Only the screens exist: `accountService` reports "not connected" and there
is no backend. The session user is held in memory.

## Goals / Non-Goals

**Goals:** collect both names at sign-up and use them in place of the optional welcome-page name.

**Non-Goals:** backend code, editing a name later, the public cook page, and changing GitHub issues.

## Decisions

- **Two required fields, first and last.** Alternative: keep an optional display name on the welcome
  page as well. Rejected: three name fields to store and explain. A required last name shuts out
  people with one name; the user accepted this.
- **Rules:** trim and NFC-normalize, then require 1 to 50 code points. No character allow-list and no
  `maxLength`, which would cut a pasted name without saying so. Capitalization is left as typed.
- **One hint above both fields:** "Your full name is shown on your public page." Both inputs point to
  it with `aria-describedby`, so `FormField` merges a caller's description with its own message.
- **Layout:** first name above last name at every width, like the other fields. The user chose this
  over side by side.
- **Session user** holds `firstName` and `lastName` instead of `name`, so greetings and initials never
  have to split a full name.
- **Errors:** too long shows while typing, like a bad username; empty shows after the first attempt.

## Risks / Trade-offs

- [The API may count length differently; C# `string.Length` counts UTF-16 units] → The knowledge base
  states that the API counts code points.
- [Real names are public] → The hint says so before the cook types.
