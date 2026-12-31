# Spec Delta

## Purpose

Defines how a developer finds out what the ForkFull API offers and tries it from a browser, and keeps those
pages out of production unless they are turned on.

## ADDED Requirements

### Requirement: API description
Where the documentation is served, the API SHALL have an OpenAPI document at `/openapi/v1.json` that covers every
endpoint, with its request and each answer it can give.

#### Scenario: Registration described
- **WHEN** a developer opens `/openapi/v1.json` in Development
- **THEN** it lists `POST /api/accounts` with its request fields and its `201`, `400` and `409` answers

### Requirement: Interactive API page
Where the documentation is served, the API SHALL have a page at `/scalar` where a developer can read about each
endpoint and send requests to it.

#### Scenario: Try registration
- **WHEN** a developer opens `/scalar` in Development and sends a valid registration
- **THEN** the page shows the `201` answer and the account is saved

### Requirement: Documentation switch
The API SHALL serve the API description and the interactive page when `Documentation:Enabled` is `true`. When
that setting is not present, it SHALL serve them in Development only. When the setting is `false`, it SHALL NOT
serve them in any environment.

#### Scenario: Production by default
- **WHEN** a client opens `/scalar` or `/openapi/v1.json` in Production and the setting is not present
- **THEN** the answer is `404`

#### Scenario: Enabled outside Development
- **WHEN** `Documentation:Enabled` is `true` and a client opens `/scalar` or `/openapi/v1.json` in Production
- **THEN** the page or document is served

#### Scenario: Disabled in Development
- **WHEN** `Documentation:Enabled` is `false` and a client opens `/scalar` or `/openapi/v1.json` in Development
- **THEN** the answer is `404`

### Requirement: Requests stay local
The interactive page SHALL send a developer's requests directly to the API, and SHALL NOT send them through an
outside service.

#### Scenario: Request sent from the page
- **WHEN** a developer sends a registration from `/scalar`
- **THEN** the browser sends it to the API's own address only
