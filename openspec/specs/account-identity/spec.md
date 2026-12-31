# account-identity Specification

## Purpose

Defines how the ForkFull backend stores cooks' accounts and protects them: the account store and its
migration, unique emails, allowed username characters, password rules and lockout after failed
attempts.

## Requirements

### Requirement: Account store
The system SHALL store accounts in PostgreSQL, in a schema named `accounts` that also holds the
store's migration history. An account SHALL hold an email, a username and a password, and SHALL NOT
hold the cook's first name, last name, cuisines or a phone number.

#### Scenario: Account saved
- **WHEN** an account is created with a valid email, username and password
- **THEN** it is saved and can be found by its email

#### Scenario: Password not readable
- **WHEN** an account is saved
- **THEN** the store holds a hash of the password and not the password itself

#### Scenario: Connection string missing
- **WHEN** the application starts without the `ConnectionStrings:ForkFull` setting
- **THEN** startup fails with an error that names `ConnectionStrings:ForkFull`

### Requirement: Account store migration
The system SHALL create and update the account tables through migrations that can safely be applied
again.

#### Scenario: Empty database
- **WHEN** the migration is applied to an empty database
- **THEN** the account tables exist in the `accounts` schema

#### Scenario: Migrated twice
- **WHEN** the migration is applied to a database that already has it
- **THEN** it succeeds, changes nothing and leaves no migration pending

### Requirement: Unique email
The system SHALL allow an email on one account only, ignoring letter case. The database SHALL enforce
this as well, so that two registrations at the same moment cannot both succeed.

#### Scenario: Same email
- **WHEN** an account is created with an email that another account uses
- **THEN** it is refused as a duplicate email and no account is saved

#### Scenario: Same email in different letter case
- **WHEN** an account exists for `cook@example.com` and another is created with `COOK@Example.com`
- **THEN** it is refused as a duplicate email and no account is saved

#### Scenario: Two registrations at the same moment
- **WHEN** two accounts with the same email both pass the application's own check
- **THEN** the database saves one and refuses the other

### Requirement: Username characters
The system SHALL accept only the characters `a-z`, `0-9`, `.`, `_` and `-` in a username.

#### Scenario: Allowed characters
- **WHEN** an account is created with the username `cook.one_2-b`
- **THEN** the username is accepted

#### Scenario: Capital letter
- **WHEN** an account is created with the username `CookOne`
- **THEN** it is refused as an invalid username

#### Scenario: Space in username
- **WHEN** an account is created with the username `cook one`
- **THEN** it is refused as an invalid username

### Requirement: Password length
The system SHALL refuse a password shorter than 8 characters.

#### Scenario: Seven characters
- **WHEN** the password is `zqkv7m!`
- **THEN** it is refused as too short

#### Scenario: Eight characters
- **WHEN** the password is `zqkvmw7!`
- **THEN** it is accepted

### Requirement: Password digit
The system SHALL refuse a password without a digit from `0` to `9`.

#### Scenario: No digit
- **WHEN** the password is `zqkvmwp!`
- **THEN** it is refused for having no digit

#### Scenario: One digit
- **WHEN** the password is `zqkvmw7!`
- **THEN** it is accepted

### Requirement: Password symbol
The system SHALL refuse a password without a symbol. A symbol is any character other than `a-z`,
`A-Z`, `0-9` and a space.

#### Scenario: No symbol
- **WHEN** the password is `zqkvmwp7`
- **THEN** it is refused for having no symbol

#### Scenario: One symbol
- **WHEN** the password is `zqkvmw7!`
- **THEN** it is accepted

#### Scenario: Space as the symbol
- **WHEN** the only character that is neither a letter nor a digit is a space, as in `zqkvmw 7`
- **THEN** it is refused for containing a space and for having no symbol

### Requirement: Password letter case and repetition
The system SHALL NOT require a lowercase letter, an uppercase letter or a minimum number of different
characters in a password.

#### Scenario: No uppercase letter
- **WHEN** the password is `zqkvmw7!`
- **THEN** it is accepted

#### Scenario: No lowercase letter
- **WHEN** the password is `ZQKVMW7!`
- **THEN** it is accepted

#### Scenario: Repeated characters
- **WHEN** the password is `7!7!7!7!`
- **THEN** it is accepted

### Requirement: Account lockout
The system SHALL lock an account when its failed attempts reach the configured maximum, for the
configured duration. Lockout SHALL apply to new accounts.

#### Scenario: Below the maximum
- **WHEN** the maximum is 3 and a new account has 2 failed attempts in a row
- **THEN** the account is not locked

#### Scenario: Maximum reached
- **WHEN** the maximum is 3 and a new account has a third failed attempt in a row
- **THEN** the account is locked for the configured duration

### Requirement: Lockout configuration
The system SHALL read the maximum number of failed attempts from
`Accounts:Lockout:MaxFailedAttempts` and the duration in minutes from
`Accounts:Lockout:DurationMinutes`. A missing value SHALL fall back to 3 attempts and 5 minutes.

#### Scenario: Defaults
- **WHEN** neither setting is present
- **THEN** an account locks after 3 failed attempts, for 5 minutes

#### Scenario: One setting missing
- **WHEN** `MaxFailedAttempts` is 4 and `DurationMinutes` is not present
- **THEN** an account locks after 4 failed attempts, for 5 minutes

#### Scenario: Overridden values
- **WHEN** `MaxFailedAttempts` is 4 and `DurationMinutes` is 10
- **THEN** an account locks after 4 failed attempts, for 10 minutes

#### Scenario: Environment variable
- **WHEN** `appsettings.json` sets `MaxFailedAttempts` to 3 and the environment variable
  `Accounts__Lockout__MaxFailedAttempts` is 4
- **THEN** an account locks after 4 failed attempts

### Requirement: Invalid lockout configuration
The system SHALL refuse to start when a lockout setting is below 1 or is not a whole number, and the
error SHALL name the setting.

#### Scenario: Value below 1
- **WHEN** `MaxFailedAttempts` or `DurationMinutes` is `0` or `-1`
- **THEN** startup fails with an error that names the setting

#### Scenario: Value that is not a number
- **WHEN** `MaxFailedAttempts` or `DurationMinutes` is `abc`
- **THEN** startup fails with an error that names the setting

### Requirement: Password without whitespace
The system SHALL refuse a password that contains any whitespace character, including a space or a tab.

#### Scenario: Space inside the password
- **WHEN** the password is `correct horse battery 9`
- **THEN** it is refused for containing a space

#### Scenario: Space at the end
- **WHEN** the password is `zqkvmw7! ` with a space after the `!`
- **THEN** it is refused for containing a space
