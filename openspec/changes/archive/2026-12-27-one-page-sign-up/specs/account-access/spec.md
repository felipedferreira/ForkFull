# Spec Delta

## MODIFIED Requirements

### Requirement: Account access routing
The app SHALL register client-side routes for the landing page and each access page, so every flow
is reachable by URL and unknown paths are handled.

#### Scenario: Landing page preserved
- **WHEN** a visitor opens `/`
- **THEN** the existing landing page is shown

#### Scenario: Access pages reachable by URL
- **WHEN** a signed-out visitor navigates to `/sign-in`, `/sign-in/trouble` or `/sign-up`
- **THEN** the corresponding access page is rendered

#### Scenario: Already logged in
- **WHEN** a logged-in cook opens `/sign-in` or `/sign-up`
- **THEN** the cook is sent to `/`

#### Scenario: Unknown route
- **WHEN** a visitor navigates to a path that is not registered
- **THEN** the visitor is sent to the landing page

### Requirement: Sign in
The sign-in page SHALL authenticate with an email or username and a password, and SHALL reject
invalid credentials with a single generic message.

#### Scenario: Successful sign in
- **WHEN** the visitor submits an email or username and a password that match an account
- **THEN** a signed-in state is shown

#### Scenario: Invalid credentials
- **WHEN** the account does not exist or the password is wrong
- **THEN** the form shows one generic message that does not reveal which was wrong, and keeps what was typed

#### Scenario: Keep me signed in
- **WHEN** the visitor opens the sign-in page
- **THEN** the "Keep me logged in" option is checked by default

#### Scenario: Links present
- **WHEN** the visitor is on the sign-in page
- **THEN** links are shown for "Forgot your password?" to `/sign-in/trouble` and "Create an account" to `/sign-up`

#### Scenario: Email carried to other pages
- **WHEN** the visitor has typed an email on the sign-in page and follows the create-account or trouble link
- **THEN** that email is pre-filled on the next page

### Requirement: Errors and focus
Access forms SHALL show errors in a way that keeps the visitor oriented, and SHALL manage focus so
keyboard and screen reader users know where they are.

#### Scenario: Errors after first attempt
- **WHEN** the visitor has not yet tried to continue
- **THEN** no field errors are shown, except for a username that cannot be used; after the first attempt, errors show and update as the visitor types

#### Scenario: Focus on first invalid field
- **WHEN** a submit finds invalid fields
- **THEN** focus moves to the first invalid field

#### Scenario: Step title focus
- **WHEN** the welcome page opens, or a page opens without a text field
- **THEN** its title takes focus

#### Scenario: Not by color alone
- **WHEN** a field shows an error or a success message
- **THEN** the message has an icon and words

### Requirement: Session-scoped form state
Form entries SHALL stay in memory only and SHALL be cleared by a full page reload.

#### Scenario: Reload clears entries
- **WHEN** the visitor reloads a page during sign-up or sign-in
- **THEN** the entered values are cleared

## REMOVED Requirements

### Requirement: Sign up in three steps
**Reason**: Replaced by a one-page sign-up with fewer details.
**Migration**: Use `/sign-up`. Names and cuisines are optional on `/welcome`. No accounts exist yet, so there is no data to move.

## ADDED Requirements

### Requirement: Sign up on one page
The sign-up page SHALL create an account from an email, a username and a password.

#### Scenario: Account created
- **WHEN** the visitor submits valid details and the account service accepts them
- **THEN** the cook is logged in and sent to `/welcome`

#### Scenario: Invalid details
- **WHEN** the visitor submits an invalid email, a username outside the format rules, or a password that is too short or common
- **THEN** each field shows how to fix it and no account is requested

#### Scenario: Email already in use
- **WHEN** account creation reports that the email is taken
- **THEN** the email field says so and offers a link to log in with that email filled in

#### Scenario: Username already in use
- **WHEN** the availability check or account creation reports that the username is taken
- **THEN** the username field says so, and any suggestions from the account service can be tapped to fill the field

#### Scenario: Availability check fails
- **WHEN** the username cannot be checked
- **THEN** the visitor can still submit, and account creation decides

#### Scenario: Password can be shown
- **WHEN** the visitor chooses "Show" on the password field
- **THEN** the password is readable, and there is no confirmation field

### Requirement: Reserved usernames
Sign-up SHALL refuse usernames that match app addresses or official-sounding names.

#### Scenario: Reserved username
- **WHEN** the visitor enters a reserved username such as `welcome` or `sign-in`
- **THEN** the field says it can't be used and the form does not submit

### Requirement: Welcome page
The welcome page SHALL show a new cook their public address and offer an optional name and optional
cuisines.

#### Scenario: Save
- **WHEN** the cook chooses "Save and start" and the account service accepts the details
- **THEN** the cook is sent to `/` with a message that welcomes them by name, or by username if they gave none

#### Scenario: Skip
- **WHEN** the cook chooses "Skip for now", or saves without entering anything
- **THEN** the cook is sent to `/` and nothing is saved

#### Scenario: Save fails
- **WHEN** the details cannot be saved
- **THEN** a message is shown, the entries are kept and the cook can try again or skip

#### Scenario: Opened while logged out
- **WHEN** a visitor who is not logged in opens `/welcome`
- **THEN** the visitor is sent to `/sign-in`

### Requirement: Logging out
Logging out SHALL need no confirmation and SHALL open the sign-in page with a short message.

#### Scenario: Log out
- **WHEN** a logged-in cook chooses "Log out"
- **THEN** the sign-in page opens with a message that they are logged out
