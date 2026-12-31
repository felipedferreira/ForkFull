# Spec Delta

## Purpose

Defines how a user creates a ForkFull account through the API: what a registration needs, which values are
refused and how, and what must stay private.

## ADDED Requirements

### Requirement: Register an account
The API SHALL create an account when `POST /api/accounts` receives a valid `email`, `username` and
`password`. It SHALL answer `201` with the account's `id` and `username`.

#### Scenario: Account created
- **WHEN** a registration has the email `cook@example.com`, the username `cook.one` and the password `zqkvmw7!`, and neither the email nor the username is in use
- **THEN** the answer is `201` with an `id` and the username `cook.one`, and the account is saved

#### Scenario: Not signed in
- **WHEN** a registration succeeds
- **THEN** the answer contains no cookie or token

### Requirement: Email rules
The API SHALL ignore spaces around an email and store it in lowercase. It SHALL refuse an email that is
missing, does not look like `name@domain.tld`, is longer than 256 characters before or after Unicode
normalization, or contains control characters.

#### Scenario: Spaces and capitals
- **WHEN** a registration has the email ` Cook@Example.com `
- **THEN** the account is saved with the email `cook@example.com`

#### Scenario: Malformed email
- **WHEN** the email is `cook`, `cook@example` or `cook one@example.com`
- **THEN** the answer is `400` with an error for `email`

#### Scenario: Email too long
- **WHEN** the email has 257 characters
- **THEN** the answer is `400` with an error for `email`

#### Scenario: Email too long once normalized
- **WHEN** the email has 212 characters and Unicode normalization makes it longer than 256
- **THEN** the answer is `400` with an error for `email`

### Requirement: Username rules
The API SHALL accept only usernames of 3 to 20 characters from `a-z`, `0-9`, `.`, `_` and `-` that start and
end with a letter or a number. It SHALL refuse any other username without changing it.

#### Scenario: Shortest and longest
- **WHEN** a valid username has 3 or 20 characters
- **THEN** it is accepted

#### Scenario: Too short or too long
- **WHEN** a username has 2 or 21 characters
- **THEN** the answer is `400` with an error for `username`

#### Scenario: Capital letter
- **WHEN** the username is `CookOne`
- **THEN** the answer is `400` with an error for `username`

#### Scenario: Symbol at the start or end
- **WHEN** the username is `.cook` or `cook-`
- **THEN** the answer is `400` with an error for `username`

### Requirement: Reserved usernames
The API SHALL refuse the same reserved usernames as the sign-up screen: app addresses and names that look
official.

#### Scenario: Reserved name
- **WHEN** the username is `admin` or `settings`
- **THEN** the answer is `400` with an error for `username`

### Requirement: Password rules on registration
The API SHALL refuse a password that breaks the account password rules, and SHALL say which rules it breaks.

#### Scenario: Several rules broken
- **WHEN** the password is `abc`
- **THEN** the answer is `400`, and the errors for `password` say that it is too short, has no digit and has no symbol

#### Scenario: Space instead of a symbol
- **WHEN** the password is `correct horse battery 9`
- **THEN** the answer is `400`, and the errors for `password` say that it contains a space and has no symbol

### Requirement: All problems at once
The API SHALL report every invalid field in one answer, and SHALL NOT create an account when any field is
invalid.

#### Scenario: Several invalid fields
- **WHEN** a registration has a malformed email, a reserved username and a password without a digit
- **THEN** the answer is `400` with errors for `email`, `username` and `password`, and no account is saved

#### Scenario: Missing fields
- **WHEN** a registration is `{}`
- **THEN** the answer is `400` with errors for `email`, `username` and `password`

### Requirement: Email already used
The API SHALL refuse an email that another account uses, in any letter case, with `409` and the code
`email-taken`.

#### Scenario: Same email
- **WHEN** an account uses `cook@example.com` and a registration has the email `COOK@example.com`
- **THEN** the answer is `409` with the code `email-taken`, and no account is saved

#### Scenario: Email and username both used
- **WHEN** both the email and the username of a registration are in use
- **THEN** the answer is `409` with the code `email-taken`

### Requirement: Username already used
The API SHALL refuse a username that another account uses with `409` and the code `username-taken`.

#### Scenario: Same username
- **WHEN** an account uses the username `cook.one` and a registration has that username and a new email
- **THEN** the answer is `409` with the code `username-taken`, and no account is saved

### Requirement: Registrations at the same moment
The API SHALL create one account only when registrations with the same email or username arrive at the same
moment, and SHALL answer the others as taken.

#### Scenario: Same email twice
- **WHEN** two registrations with the same email and different usernames arrive at the same moment
- **THEN** one answer is `201` and the other is `409` with the code `email-taken`

#### Scenario: Same username twice
- **WHEN** two registrations with the same username and different emails arrive at the same moment
- **THEN** one answer is `201` and the other is `409` with the code `username-taken`

### Requirement: Registration privacy
The system SHALL NOT write the email or password of a registration to its logs, and SHALL NOT return the
password.

#### Scenario: Successful registration
- **WHEN** a registration succeeds
- **THEN** the logs can hold the account's id but not its email or password

#### Scenario: Refused registration
- **WHEN** a registration is refused as invalid or taken
- **THEN** neither the logs nor the answer contain the password, and the logs do not contain the email

### Requirement: Error format
The API SHALL answer every error with a problem details document (`application/problem+json`), and SHALL NOT
reveal internal details in it outside Development.

#### Scenario: Malformed request
- **WHEN** a registration's body is not valid JSON
- **THEN** the answer is a `400` problem document

#### Scenario: Unknown address
- **WHEN** a client calls an address that does not exist
- **THEN** the answer is a `404` problem document

#### Scenario: Unexpected failure
- **WHEN** the database cannot be reached outside Development
- **THEN** the answer is a `500` problem document without exception text or a stack trace
