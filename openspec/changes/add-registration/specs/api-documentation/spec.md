# Spec Delta

## Purpose

Defines how a developer finds out what the ForkFull API offers and tries it from a browser, and keeps those
pages out of production.

## ADDED Requirements

### Requirement: API description
In Development, the API SHALL serve an OpenAPI document at `/openapi/v1.json` that covers every endpoint, with
its request and each answer it can give.

#### Scenario: Registration described
- **WHEN** a developer opens `/openapi/v1.json` in Development
- **THEN** it lists `POST /api/accounts` with its request fields and its `201`, `400` and `409` answers

### Requirement: Interactive API page
In Development, the API SHALL serve a page at `/scalar` where a developer can read about each endpoint and send
requests to it.

#### Scenario: Try registration
- **WHEN** a developer opens `/scalar` in Development and sends a valid registration
- **THEN** the page shows the `201` answer and the account is saved

### Requirement: Documentation only in Development
The API SHALL NOT serve the API description or the interactive page outside Development.

#### Scenario: Production
- **WHEN** a client opens `/scalar` or `/openapi/v1.json` in Production
- **THEN** the answer is `404`

### Requirement: Requests stay local
The interactive page SHALL send a developer's requests directly to the API, and SHALL NOT send them through an
outside service.

#### Scenario: Request sent from the page
- **WHEN** a developer sends a registration from `/scalar`
- **THEN** the browser sends it to the API's own address only
