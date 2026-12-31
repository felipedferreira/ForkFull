# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: No spaces removed from usernames
The sign-up page SHALL NOT remove spaces from a username. A username with a space SHALL be refused with the
format message, like any other username outside the format rules.

#### Scenario: Space typed in the username
- **WHEN** the visitor submits the username `Ana Ribeiro`
- **THEN** the username field says "Use lowercase letters, numbers, dots, dashes and underscores only." and no
  account is requested
