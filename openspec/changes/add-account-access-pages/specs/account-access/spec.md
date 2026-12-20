# Spec Delta

## Purpose

Defines the browser-facing account access experience for ForkFull: how a cook signs up in three
steps, signs in, and gets help when they cannot sign in, including validation, focus handling, and
the not-connected states shown while no backend exists.

## ADDED Requirements

### Requirement: Account access routing
The app SHALL register client-side routes for the landing page and each access page, so every flow
is reachable by URL and unknown paths are handled.

#### Scenario: Landing page preserved
- **WHEN** a visitor opens `/`
- **THEN** the existing landing page is shown

#### Scenario: Access pages reachable by URL
- **WHEN** a visitor navigates to `/sign-in`, `/sign-in/trouble`, `/sign-up`, `/sign-up/username`, or `/sign-up/feed`
- **THEN** the corresponding access page is rendered

#### Scenario: Unknown route
- **WHEN** a visitor navigates to a path that is not registered
- **THEN** the visitor is sent to the landing page

### Requirement: Sign up in three steps
The sign-up flow SHALL collect account details, then a username, then optional cuisine choices, and
SHALL create the account only at the final step.

#### Scenario: Account step validation
- **WHEN** the visitor continues with an empty field, an invalid email, a password shorter than the minimum length, or a confirmation that does not match
- **THEN** the step shows a field-level message and does not advance

#### Scenario: Username step
- **WHEN** the visitor enters a username that does not meet the format rules
- **THEN** the step shows the format guidance and does not advance
- **WHEN** the visitor enters a username that is already taken
- **THEN** the step shows that it is taken and does not advance

#### Scenario: Account created at the last step
- **WHEN** the visitor chooses "See my feed" or "Skip for now" on the cuisine step
- **THEN** the account service is asked to create the account with the details entered

#### Scenario: Email already in use
- **WHEN** account creation reports that the email is taken
- **THEN** the visitor returns to the account step with a message on the email field

#### Scenario: Username already in use at creation
- **WHEN** account creation reports that the username is taken
- **THEN** the visitor returns to the username step with a message on the username field

#### Scenario: Later step without earlier details
- **WHEN** a visitor opens the username or cuisine step without the details from the account step
- **THEN** the visitor is sent to the account step

#### Scenario: Link to sign in
- **WHEN** the visitor is on the account step
- **THEN** a "Back to sign in" link leads to `/sign-in`

### Requirement: Sign in
The sign-in page SHALL authenticate with an email or username and a password, and SHALL reject
invalid credentials with a single generic message.

#### Scenario: Successful sign in
- **WHEN** the visitor submits an email or username and a password that match an account
- **THEN** a signed-in state is shown

#### Scenario: Invalid credentials
- **WHEN** the account does not exist or the password is wrong
- **THEN** the form shows one generic message that does not reveal which was wrong

#### Scenario: Keep me signed in
- **WHEN** the visitor opens the sign-in page
- **THEN** the "Keep me signed in on this device" option is checked by default

#### Scenario: Links present
- **WHEN** the visitor is on the sign-in page
- **THEN** links are shown for "Trouble signing in?" to `/sign-in/trouble` and "Create an account" to `/sign-up`

#### Scenario: Email carried to other pages
- **WHEN** the visitor has typed an email on the sign-in page and follows the create-account or trouble link
- **THEN** that email is pre-filled on the next page

### Requirement: Trouble signing in
The trouble page SHALL accept the email the account was created with and SHALL always show the same
confirmation, without revealing whether an account exists.

#### Scenario: Submit email
- **WHEN** the visitor submits a syntactically valid email and the account service accepts the request
- **THEN** a generic "check your email" confirmation is shown, saying that if an account uses that email, a username and a password reset link have been sent to it

#### Scenario: Recovery not connected or unavailable
- **WHEN** the visitor submits a syntactically valid email and the account service reports not connected or unavailable
- **THEN** the page shows "Password recovery is not connected yet." or the unavailable message, and no confirmation appears

#### Scenario: Invalid or empty email
- **WHEN** the visitor submits an empty or malformed email
- **THEN** a field-level message is shown and no confirmation appears

#### Scenario: Use a different email
- **WHEN** the visitor chooses "Use a different email" on the confirmation
- **THEN** the form returns with the email field focused

### Requirement: Account service boundary
All account actions SHALL go through a single account service that performs no network requests of
its own and reports "not connected" until the backend exists, so the UI never shows a success that did
not happen.

#### Scenario: Not connected
- **WHEN** the visitor submits any account action
- **THEN** the form shows a "not connected yet" message for that action and no account is created or signed in

#### Scenario: No demo account
- **WHEN** the visitor signs in with any credentials
- **THEN** the sign-in succeeds only if the account service reports success, and no demo account exists

#### Scenario: Service unavailable
- **WHEN** an account action cannot reach the service
- **THEN** the form shows an unavailable message and the visitor can try again

### Requirement: Errors and focus
Access forms SHALL show errors in a way that keeps the visitor oriented, and SHALL manage focus so
keyboard and screen reader users know where they are.

#### Scenario: Errors after first attempt
- **WHEN** the visitor has not yet tried to continue
- **THEN** no field errors are shown; after the first attempt, errors show and update as the visitor types

#### Scenario: Focus on first invalid field
- **WHEN** a submit finds invalid fields
- **THEN** focus moves to the first invalid field

#### Scenario: Step title focus
- **WHEN** a step opens without a text field
- **THEN** its title takes focus

### Requirement: Session-scoped form state
Form entries SHALL stay in memory across the steps of a flow and SHALL be cleared by a full page
reload.

#### Scenario: Reload clears entries
- **WHEN** the visitor reloads a page during sign-up or sign-in
- **THEN** the entered values are cleared and the flow starts from its first step

### Requirement: Light and dark themes
The access pages SHALL support light and dark themes, and the visitor's choice SHALL be remembered
between visits.

#### Scenario: Toggle theme
- **WHEN** the visitor switches the theme
- **THEN** the pages change palette without a reload

#### Scenario: Choice remembered
- **WHEN** the visitor returns after choosing a theme
- **THEN** the chosen theme is applied
