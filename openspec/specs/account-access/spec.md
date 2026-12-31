# account-access Specification

## Purpose

Defines the browser-facing account access experience for ForkFull: how a cook signs up on one page,
is welcomed, logs in and out, and gets help when they cannot log in, including validation, focus
handling, and the not-connected states shown while no backend exists.

## Requirements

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

### Requirement: Light and dark themes
The access pages SHALL support light and dark themes, and the visitor's choice SHALL be remembered
between visits.

#### Scenario: Toggle theme
- **WHEN** the visitor switches the theme
- **THEN** the pages change palette without a reload

#### Scenario: Choice remembered
- **WHEN** the visitor returns after choosing a theme
- **THEN** the chosen theme is applied

### Requirement: Sign up on one page
The sign-up page SHALL create an account from a first name, a last name, an email, a username and a password.

#### Scenario: Account created
- **WHEN** the visitor submits valid details and the account service accepts them
- **THEN** the cook is logged in and sent to `/welcome`

#### Scenario: Invalid details
- **WHEN** the visitor submits a missing or too long name, an invalid email, a username outside the format rules, or a password that is too short, contains a space, or is missing a digit or a symbol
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

### Requirement: Logging out
Logging out SHALL need no confirmation and SHALL open the sign-in page with a short message.

#### Scenario: Log out
- **WHEN** a logged-in cook chooses "Log out"
- **THEN** the sign-in page opens with a message that they are logged out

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

### Requirement: Password rules at sign-up
Sign-up SHALL require a password of at least 8 characters with a digit from `0` to `9` and a symbol.
A symbol is any character other than `a-z`, `A-Z`, `0-9` and a space. Sign-up SHALL refuse a password that
contains a space. The field SHALL show one problem at a time: length first, then spaces, then what is missing.

#### Scenario: Rules shown before typing
- **WHEN** the visitor opens the sign-up page
- **THEN** the password field says "At least 8 characters, a number and a symbol."

#### Scenario: Too short
- **WHEN** the visitor submits the password `zqkv7m!`
- **THEN** the field says "Use at least 8 characters." and no account is requested

#### Scenario: Space
- **WHEN** the visitor submits the password `zqkvmw 7!`
- **THEN** the field says "Use no spaces." and no account is requested

#### Scenario: No digit
- **WHEN** the visitor submits the password `zqkvmwp!`
- **THEN** the field says "Add a number." and no account is requested

#### Scenario: No symbol
- **WHEN** the visitor submits the password `zqkvmwp7`
- **THEN** the field says "Add a symbol, like ! or ?." and no account is requested

#### Scenario: No digit and no symbol
- **WHEN** the visitor submits the password `zqkvmwpx`
- **THEN** the field says "Add a number and a symbol, like ! or ?." and no account is requested

#### Scenario: Password meets the rules
- **WHEN** the visitor types `zqkvmw7!`
- **THEN** the field shows "At least 8 characters, a number and a symbol" as a success message

#### Scenario: Message changes are announced
- **WHEN** the visitor has tried to submit and the password message changes while they type
- **THEN** the new message is announced to screen readers once

### Requirement: No spaces removed from usernames
The sign-up page SHALL NOT remove spaces from a username. A username with a space SHALL be refused with the
format message, like any other username outside the format rules.

#### Scenario: Space typed in the username
- **WHEN** the visitor submits the username `Ana Ribeiro`
- **THEN** the username field says "Use lowercase letters, numbers, dots, dashes and underscores only." and no
  account is requested
