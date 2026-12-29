import { describe, expect, it } from 'vitest'

import { RESERVED_HANDLES } from './reservedHandles'
import { handleProblem, isValidEmail, nameProblem, normalizeHandle, passwordProblem } from './validation'

describe('isValidEmail', () => {
  it.each(['ana@example.com', '  ana@example.com  ', 'ana+recipes@mail.example.co'])('accepts "%s"', (email) => {
    expect(isValidEmail(email)).toBe(true)
  })

  it.each(['', 'ana', 'ana@example', 'ana@example.c', 'ana ribeiro@example.com'])('rejects "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false)
  })
})

describe('passwordProblem', () => {
  // No uppercase letter, no lowercase letter, few different characters, and a space as the symbol.
  it.each(['zqkvmw7!', 'ZQKVMW7!', '7!7!7!7!', 'correct horse battery 9'])('accepts "%s"', (password) => {
    expect(passwordProblem(password)).toBeNull()
  })

  it('asks for more characters when only the length is wrong', () => {
    expect(passwordProblem('zqkv7m!')).toBe('Use at least 8 characters.')
  })

  // "password" also lacks a number and a symbol, but asking for those would invite "password1!".
  it.each(['password', 'PassWord', 'p@ssw0rd', 'P@SSW0RD'])('rejects the common password "%s"', (password) => {
    expect(passwordProblem(password)).toBe('That password is easy to guess. Try random words with a number and a symbol.')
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

  it('refuses more than 50 characters', () => {
    expect(nameProblem('a'.repeat(51), 'first name')).toEqual({ message: 'Use 50 characters or fewer.', bad: true })
  })
})

describe('normalizeHandle', () => {
  it('lowercases and removes spaces', () => {
    expect(normalizeHandle(' Ana Ribeiro ')).toBe('anaribeiro')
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
