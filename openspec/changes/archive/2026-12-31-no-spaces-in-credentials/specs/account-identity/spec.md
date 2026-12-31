# Spec Delta

## MODIFIED Requirements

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

### Requirement: Password symbol
The system SHALL refuse a password without a symbol. A symbol is any character other than `a-z`, `A-Z`, `0-9`
and a space.

#### Scenario: No symbol
- **WHEN** the password is `zqkvmwp7`
- **THEN** it is refused for having no symbol

#### Scenario: One symbol
- **WHEN** the password is `zqkvmw7!`
- **THEN** it is accepted

#### Scenario: Space as the symbol
- **WHEN** the only character that is neither a letter nor a digit is a space, as in `zqkvmw 7`
- **THEN** it is refused for containing a space and for having no symbol

## ADDED Requirements

### Requirement: Password without whitespace
The system SHALL refuse a password that contains any whitespace character, including a space or a tab.

#### Scenario: Space inside the password
- **WHEN** the password is `correct horse battery 9`
- **THEN** it is refused for containing a space

#### Scenario: Space at the end
- **WHEN** the password is `zqkvmw7! ` with a space after the `!`
- **THEN** it is refused for containing a space
