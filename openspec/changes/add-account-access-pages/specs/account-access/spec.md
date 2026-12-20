# Spec Delta

## Purpose

Defines the browser-facing account access experience for ForkFull: how a cook signs up, signs in,
recovers a forgotten password, and recovers a forgotten user ID, including validation and the
simulated states shown while no backend exists.

## ADDED Requirements

### Requirement: Account access routing
The app SHALL register client-side routes for the landing page and each access page, so every flow
is reachable by URL and unknown paths are handled gracefully.

#### Scenario: Landing page preserved
- **WHEN** a visitor opens `/`
- **THEN** the existing landing plate is shown unchanged

#### Scenario: Access pages reachable by URL
- **WHEN** a visitor navigates to `/sign-up`, `/sign-in`, `/recover/password`, `/recover/user-id`, or `/reset-password`
- **THEN** the corresponding access page is rendered

#### Scenario: Unknown route
- **WHEN** a visitor navigates to a path that is not registered
- **THEN** a not-found view is shown with a link back to the landing page

### Requirement: Sign up
The sign-up page SHALL collect a user ID, email, password, and password confirmation, and SHALL
create an account only when all fields are valid and the user ID is not already taken.

#### Scenario: Successful registration
- **WHEN** the visitor submits a unique user ID, a valid email, and matching passwords
- **THEN** the account is created in the session store and a success state is shown

#### Scenario: Missing or invalid field
- **WHEN** the visitor submits with an empty field, an invalid email, or a password shorter than the minimum length
- **THEN** the form shows a field-level validation message and does not create an account

#### Scenario: Passwords do not match
- **WHEN** the password and confirm password differ
- **THEN** the form shows a mismatch message and does not create an account

#### Scenario: User ID already taken
- **WHEN** the visitor submits a user ID that already exists
- **THEN** the form shows a "user ID is taken" error and does not create an account

#### Scenario: Link to sign in
- **WHEN** the visitor is on the sign-up page
- **THEN** a link offers to sign in instead, leading to `/sign-in`

### Requirement: Sign in
The sign-in page SHALL authenticate using user ID and password only, and SHALL reject invalid
credentials with a single generic message.

#### Scenario: Successful sign in
- **WHEN** the visitor submits a user ID and password matching an account
- **THEN** a signed-in success state is shown

#### Scenario: Invalid credentials
- **WHEN** the user ID does not exist or the password is wrong
- **THEN** the form shows one generic "user ID or password is incorrect" message that does not reveal which was wrong

#### Scenario: Recovery links present
- **WHEN** the visitor is on the sign-in page
- **THEN** links are shown for "Forgot password?" to `/recover/password` and "Forgot user ID?" to `/recover/user-id`

### Requirement: Forgot password recovery
The forgot-password page SHALL accept a user ID and SHALL always show the same confirmation,
without revealing whether an account exists.

#### Scenario: Submit user ID
- **WHEN** the visitor submits any syntactically valid user ID
- **THEN** a generic "if an account matches, we've sent a reset link to its email" confirmation is shown

#### Scenario: Empty user ID
- **WHEN** the visitor submits with an empty user ID
- **THEN** a field-level validation message is shown and no confirmation appears

### Requirement: Forgot user ID recovery
The forgot-user-ID page SHALL accept an email and SHALL always show the same confirmation, without
revealing whether an account exists.

#### Scenario: Submit email
- **WHEN** the visitor submits a syntactically valid email
- **THEN** a generic "if an account matches, we've sent its user ID to that email" confirmation is shown

#### Scenario: Invalid email
- **WHEN** the visitor submits an empty or malformed email
- **THEN** a field-level validation message is shown and no confirmation appears

### Requirement: Set new password
The reset-password page SHALL accept a new password and confirmation, standing in for the page an
emailed reset link opens.

#### Scenario: Successful reset
- **WHEN** the visitor submits a valid new password and a matching confirmation
- **THEN** a success state is shown with a link to `/sign-in`

#### Scenario: Invalid or mismatched password
- **WHEN** the new password is too short or does not match the confirmation
- **THEN** a field-level validation message is shown and no success state appears

### Requirement: Simulated access service
Access actions SHALL run against an in-memory service that performs no network calls, keeps state
for the browser session, and is seeded with one demo account.

#### Scenario: No network calls
- **WHEN** any access form is submitted
- **THEN** the outcome is produced locally with no HTTP request

#### Scenario: Simulated latency and loading state
- **WHEN** a form is submitted
- **THEN** the submit control shows a pending state until the simulated response resolves

#### Scenario: Session-scoped persistence
- **WHEN** an account is registered and the visitor later signs in during the same session
- **THEN** the sign-in succeeds against the stored account, and the store resets on full page reload
