# Spec Delta

## ADDED Requirements

### Requirement: Cook's name at sign-up
Sign-up SHALL require a first name and a last name of 1 to 50 characters each, ignoring surrounding
spaces, in any alphabet, and SHALL say before they are typed that the name is shown publicly.

#### Scenario: Missing name
- **WHEN** the visitor submits with an empty or blank first or last name
- **THEN** that field says "Enter your first name." or "Enter your last name." and no account is requested

#### Scenario: Name too long
- **WHEN** a name is longer than 50 characters after trimming
- **THEN** that field says to use 50 characters or fewer and no account is requested

#### Scenario: Names from any language
- **WHEN** a name has accents, non-Latin letters, spaces, hyphens or apostrophes
- **THEN** it is accepted as typed, apart from surrounding spaces

#### Scenario: Public name hint
- **WHEN** the visitor opens the sign-up page
- **THEN** the name fields say the name is shown on the cook's public page

#### Scenario: Greeting after log-in
- **WHEN** a cook logs in
- **THEN** the message welcomes them back by first name

#### Scenario: New cook identified by name
- **WHEN** an account is created
- **THEN** the cook's avatar shows the initials of the first and last name

## MODIFIED Requirements

### Requirement: Sign up on one page
The sign-up page SHALL create an account from a first name, a last name, an email, a username and a password.

#### Scenario: Account created
- **WHEN** the visitor submits valid details and the account service accepts them
- **THEN** the cook is logged in and sent to `/welcome`

#### Scenario: Invalid details
- **WHEN** the visitor submits a missing or too long name, an invalid email, a username outside the format rules, or a password that is too short or common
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

### Requirement: Welcome page
The welcome page SHALL show a new cook their public address and offer optional cuisines.

#### Scenario: Save
- **WHEN** the cook chooses "Save and start" and the account service accepts the cuisines
- **THEN** the cook is sent to `/` with a message that welcomes them by first name

#### Scenario: Skip
- **WHEN** the cook chooses "Skip for now", or saves without choosing anything
- **THEN** the cook is sent to `/` with the same welcome message and nothing is saved

#### Scenario: Save fails
- **WHEN** the cuisines cannot be saved
- **THEN** a message is shown, the choices are kept and the cook can try again or skip

#### Scenario: Opened while logged out
- **WHEN** a visitor who is not logged in opens `/welcome`
- **THEN** the visitor is sent to `/sign-in`
