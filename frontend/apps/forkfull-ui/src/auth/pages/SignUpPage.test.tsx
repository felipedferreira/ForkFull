// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { UNAVAILABLE_TEXT } from '../../components/FormError'
import { renderAccountPage } from '../../testing/accountPages'
import { accountService } from '../accountService'
import { SignUpPage } from './SignUpPage'

beforeEach(() => {
  // The username check runs while typing. These tests do not depend on its answer.
  vi.spyOn(accountService, 'checkHandle').mockResolvedValue({ ok: false, reason: 'not-connected' })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const firstName = () => screen.getByLabelText('First name')
const lastName = () => screen.getByLabelText('Last name')
const email = () => screen.getByLabelText('Email')
const username = () => screen.getByLabelText('Username')
const password = () => screen.getByLabelText('Password')
const createAccount = () => screen.getByRole('button', { name: 'Create account' })

// Whether the message shown under the field, not only its announcement, says this.
function isDescribedBy(input: HTMLElement, text: string): boolean {
  const ids = input.getAttribute('aria-describedby')?.split(' ') ?? []
  return screen.queryAllByText(text).some((node) => ids.includes(node.closest('p')?.id ?? ''))
}

async function typeName(typist: ReturnType<typeof userEvent.setup>) {
  await typist.type(firstName(), 'Ana')
  await typist.type(lastName(), 'Ribeiro')
}

describe('SignUpPage', () => {
  it('asks for all five fields when submitted empty, and focuses the first name', async () => {
    const typist = userEvent.setup()
    await renderAccountPage('/sign-up', SignUpPage)

    await typist.click(createAccount())

    expect(await screen.findByText('Enter an email like name@example.com.')).toBeTruthy()
    expect(screen.getByText('Enter your first name.')).toBeTruthy()
    expect(screen.getByText('Enter your last name.')).toBeTruthy()
    expect(screen.getByText('Choose a username.')).toBeTruthy()
    expect(isDescribedBy(password(), 'Use at least 8 characters.')).toBe(true)
    expect(document.activeElement).toBe(firstName())
  })

  it('creates the account with the email and the username in lower case', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: true })
    const session = await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'Ana.Ribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    await vi.waitFor(() => expect(session.startWelcome).toHaveBeenCalledWith({ handle: 'ana.ribeiro', firstName: 'Ana', lastName: 'Ribeiro' }))
    expect(createSpy).toHaveBeenCalledWith({ firstName: 'Ana', lastName: 'Ribeiro', email: 'ana@example.com', handle: 'ana.ribeiro', password: 'zqkvmw7!' })
  })

  it('refuses a username with a space and does not remove it, and requests no account', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount')
    await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'Ana Ribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    await vi.waitFor(() => expect(isDescribedBy(username(), 'Use lowercase letters, numbers, dots, dashes and underscores only.')).toBe(true))
    expect((username() as HTMLInputElement).value).toBe('ana ribeiro')
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('trims the names and keeps them as typed otherwise', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: true })
    await renderAccountPage('/sign-up', SignUpPage)

    await typist.type(firstName(), '  María José ')
    await typist.type(lastName(), " d'Ávila-李 ")
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    await vi.waitFor(() => expect(createSpy).toHaveBeenCalled())
    expect(createSpy.mock.calls[0]?.[0]).toMatchObject({ firstName: 'María José', lastName: "d'Ávila-李" })
  })

  it('refuses a blank first name and a last name over 50 characters', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount')
    await renderAccountPage('/sign-up', SignUpPage)

    await typist.type(firstName(), '   ')
    await typist.type(lastName(), 'a'.repeat(51))
    // Said while typing, before any attempt to continue.
    expect(screen.getAllByText('Use 50 characters or fewer.').length).toBeGreaterThan(0)
    await typist.click(createAccount())

    expect(await screen.findByText('Enter your first name.')).toBeTruthy()
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('says what a password needs before anything is typed', async () => {
    await renderAccountPage('/sign-up', SignUpPage)

    expect(isDescribedBy(password(), 'At least 8 characters, a number and a symbol.')).toBe(true)
  })

  it('refuses a password with no symbol, and requests no account', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount')
    await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmwp7')
    await typist.click(createAccount())

    await vi.waitFor(() => expect(isDescribedBy(password(), 'Add a symbol, like ! or ?.')).toBe(true))
    expect(document.activeElement).toBe(password())
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('refuses a password with a space, and requests no account', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount')
    await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmw 7!')
    await typist.click(createAccount())

    await vi.waitFor(() => expect(isDescribedBy(password(), 'Use no spaces.')).toBe(true))
    expect(document.activeElement).toBe(password())
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('announces each new password problem after the first attempt, then the success', async () => {
    const typist = userEvent.setup()
    await renderAccountPage('/sign-up', SignUpPage)
    const announced = () => screen.getAllByRole('status').map((status) => status.textContent)

    await typist.type(password(), 'password')
    expect(announced().join('')).not.toMatch(/Add a number/)
    await typist.click(createAccount())
    await vi.waitFor(() => expect(announced()).toContain('Add a number and a symbol, like ! or ?.'))

    await typist.type(password(), 'x')
    await vi.waitFor(() => expect(announced()).toContain('Add a number and a symbol, like ! or ?.'))
    await typist.type(password(), '7')
    await vi.waitFor(() => expect(announced()).toContain('Add a symbol, like ! or ?.'))
    await typist.type(password(), '!')
    await vi.waitFor(() => expect(announced()).toContain('At least 8 characters, a number and a symbol'))
  })

  it('says the name is public, on both name fields', async () => {
    await renderAccountPage('/sign-up', SignUpPage)

    const hint = screen.getByText('Your full name is shown on your public page.')
    expect(firstName().getAttribute('aria-describedby')).toContain(hint.id)
    expect(lastName().getAttribute('aria-describedby')).toContain(hint.id)
    expect(firstName().getAttribute('autocomplete')).toBe('given-name')
    expect(lastName().getAttribute('autocomplete')).toBe('family-name')
  })

  it('says the email already has an account, with a link to log in, and focuses the email', async () => {
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: false, reason: 'email-taken' })
    const session = await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    expect(await screen.findByText(/This email already has an account/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Log in instead' }).getAttribute('href')).toBe('/sign-in')
    expect(document.activeElement).toBe(email())
    expect(session.startWelcome).not.toHaveBeenCalled()
  })

  it('lists free usernames when the one asked for is taken, and picking one fills it in', async () => {
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'createAccount').mockResolvedValue({
      ok: false,
      reason: 'handle-taken',
      suggestions: ['ana.cooks', 'anaribeiro2'],
    })
    await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    // Shown under the field and, for screen readers, in a status line: both say the same.
    expect((await screen.findAllByText('That username is taken. Try one of these:')).length).toBeGreaterThan(0)
    expect(document.activeElement).toBe(username())

    await typist.click(screen.getByRole('button', { name: 'ana.cooks' }))

    expect(username().getAttribute('value')).toBe('ana.cooks')
    expect(document.activeElement).toBe(username())
  })

  it('says the service is not connected yet, and keeps what was typed', async () => {
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: false, reason: 'not-connected' })
    await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    expect(
      await screen.findByText("Creating an account isn't connected yet. What you typed is still here."),
    ).toBeTruthy()
    expect(email().getAttribute('value')).toBe('ana@example.com')
    expect(username().getAttribute('value')).toBe('anaribeiro')
  })

  it('offers to try again when the service cannot be reached', async () => {
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: false, reason: 'unavailable' })
    await renderAccountPage('/sign-up', SignUpPage)

    await typeName(typist)
    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'zqkvmw7!')
    await typist.click(createAccount())

    expect(await screen.findByText(UNAVAILABLE_TEXT)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  describe('Accessibility (WCAG 2.2 AA)', () => {
    it('has no accessibility violations on initial load', async () => {
      await renderAccountPage('/sign-up', SignUpPage)
      const results = await axe(document.body)
      expect(results).toHaveNoViolations()
    })

    it('has no violations after validation errors', async () => {
      const typist = userEvent.setup()
      await renderAccountPage('/sign-up', SignUpPage)

      // Trigger validation by clicking submit empty
      await typist.click(createAccount())
      await screen.findByText('Enter an email like name@example.com.')

      const results = await axe(document.body)
      expect(results).toHaveNoViolations()
    })

    it('has no violations with form filled in', async () => {
      const typist = userEvent.setup()
      await renderAccountPage('/sign-up', SignUpPage)

      await typeName(typist)
    await typist.type(email(), 'test@example.com')
      await typist.type(username(), 'testuser')
      await typist.type(password(), 'zqkvmw7!')

      const results = await axe(document.body)
      expect(results).toHaveNoViolations()
    })

    it('supports keyboard navigation through form', async () => {
      const typist = userEvent.setup()
      await renderAccountPage('/sign-up', SignUpPage)

      // The page opens on the first name, and Tab reaches the last name.
      await typist.tab()
      expect(document.activeElement).toBe(lastName())
    })
  })
})
