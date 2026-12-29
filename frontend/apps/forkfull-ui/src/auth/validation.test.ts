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
  it('accepts a password of the minimum length', () => {
    expect(passwordProblem('kx7mq2vz')).toBeNull()
  })

  it('asks for more characters when the password is too short', () => {
    expect(passwordProblem('kx7mq2v')).toBe('Use at least 8 characters.')
  })

  it('rejects a common password, whatever its case', () => {
    expect(passwordProblem('PassWord')).toMatch(/easy to guess/)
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
