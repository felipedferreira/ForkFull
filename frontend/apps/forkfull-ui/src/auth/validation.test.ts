import { describe, expect, it } from 'vitest'

import { RESERVED_HANDLES } from './reservedHandles'
import { handleProblem, isValidEmail, nameProblem, normalizeHandle, normalizeName, passwordProblem } from './validation'

describe('isValidEmail', () => {
  it.each(['ana@example.com', '  ana@example.com  ', 'ana+recipes@mail.example.co'])('accepts "%s"', (email) => {
    expect(isValidEmail(email)).toBe(true)
  })

  it.each(['', 'ana', 'ana@example', 'ana@example.c', 'ana ribeiro@example.com'])('rejects "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false)
  })
})

describe('passwordProblem', () => {
  // No uppercase letter, no lowercase letter, few different characters.
  it.each(['zqkvmw7!', 'ZQKVMW7!', '7!7!7!7!'])('accepts "%s"', (password) => {
    expect(passwordProblem(password)).toBeNull()
  })

  it('asks for more characters when only the length is wrong', () => {
    expect(passwordProblem('zqkv7m!')).toBe('Use at least 8 characters.')
  })

  // A space is not a symbol, and no whitespace is allowed.
  it.each(['correct horse battery 9', 'zqkvmw 7!', 'zqkvmw7! ', 'zqkvmw\t7!'])('refuses "%j" for its spaces', (password) => {
    expect(passwordProblem(password)).toBe('Use no spaces.')
  })

  it('asks for the length before the spaces', () => {
    expect(passwordProblem('ab cd')).toBe('Use at least 8 characters.')
  })

  it.each([
    ['zqkvmwp!', 'Add a number.'],
    ['zqkvmwp7', 'Add a symbol, like ! or ?.'],
    ['zqkvmwpx', 'Add a number and a symbol, like ! or ?.'],
  ])('says what "%s" is missing', (password, message) => {
    expect(passwordProblem(password)).toBe(message)
  })
})

describe('nameProblem', () => {
  it.each(['Ana', ' Ana ', "O'Brien", 'Mary Jane', '李', '𠮷'.repeat(50), 'e\u0301'.repeat(50)])('accepts "%s"', (name) => {
    expect(nameProblem(name, 'first name')).toBeNull()
  })

  it.each(['', '   '])('asks for a name when given "%s"', (name) => {
    expect(nameProblem(name, 'last name')).toEqual({ message: 'Enter your last name.', bad: false })
  })

  it.each(['\u200B', '\u200C\u200D', ' \u202E '])('treats the invisible name %j as missing', (name) => {
    expect(nameProblem(name, 'first name')).toEqual({ message: 'Enter your first name.', bad: false })
  })

  it('strips invisible and direction override characters, but keeps joiners', () => {
    expect(normalizeName('\u202EAn\u200Ba\u0007')).toBe('Ana')
    expect(normalizeName('می\u200Cنا')).toBe('می\u200Cنا')
    expect(normalizeName('क्\u200Dष')).toBe('क्\u200Dष')
  })

  it('refuses more than 50 characters', () => {
    expect(nameProblem('a'.repeat(51), 'first name')).toEqual({ message: 'Use 50 characters or fewer.', bad: true })
  })
})

describe('normalizeHandle', () => {
  it('lowercases and keeps spaces, so the format check refuses them', () => {
    expect(normalizeHandle(' Ana Ribeiro ')).toBe(' ana ribeiro ')
    expect(handleProblem('ana ribeiro')).toEqual({
      message: 'Use lowercase letters, numbers, dots, dashes and underscores only.',
      bad: true,
    })
  })
})

describe('handleProblem', () => {
  it.each(['ana', 'ana.ribeiro', 'ana-2_b', 'a'.repeat(20)])('accepts "%s"', (handle) => {
    expect(handleProblem(handle)).toBeNull()
  })

  it.each(['', 'an', 'ana.'])('treats "%s" as unfinished, not wrong', (handle) => {
    expect(handleProblem(handle)).toMatchObject({ bad: false })
  })

  it.each(['Ana', 'ana ribeiro', '.ana', 'a'.repeat(21)])('rejects "%s"', (handle) => {
    expect(handleProblem(handle)).toMatchObject({ bad: true })
  })

  it('rejects a reserved username that is otherwise valid', () => {
    const reserved = [...RESERVED_HANDLES].find((handle) => /^[a-z0-9]{3,20}$/.test(handle))
    expect(reserved).toBeDefined()
    expect(handleProblem(reserved ?? '')).toEqual({ message: "That username can't be used. Try another.", bad: true })
  })
})
