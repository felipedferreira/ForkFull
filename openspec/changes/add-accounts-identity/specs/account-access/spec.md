# Spec Delta

## MODIFIED Requirements

### Requirement: Sign up on one page
The sign-up page SHALL create an account from a first name, a last name, an email, a username and a password.

#### Scenario: Account created
- **WHEN** the visitor submits valid details and the account service accepts them
- **THEN** the cook is logged in and sent to `/welcome`

#### Scenario: Invalid details
- **WHEN** the visitor submits a missing or too long name, an invalid email, a username outside the format rules, or a password that is too short, common, or missing a digit or a symbol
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

## ADDED Requirements

### Requirement: Password rules at sign-up
Sign-up SHALL require a password of at least 8 characters with a digit from `0` to `9` and a symbol,
that is not a common password in any letter case. A symbol is any character other than `a-z`, `A-Z`
and `0-9`. The field SHALL show one problem at a time: length first, then common, then what is missing.

#### Scenario: Rules shown before typing
- **WHEN** the visitor opens the sign-up page
- **THEN** the password field says "At least 8 characters, a number and a symbol."

#### Scenario: Too short
- **WHEN** the visitor submits the password `zqkv7m!`
- **THEN** the field says "Use at least 8 characters." and no account is requested

#### Scenario: Common password
- **WHEN** the visitor submits `password` or `P@SSW0RD`
- **THEN** the field says "That password is easy to guess. Try random words with a number and a symbol." and no account is requested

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
