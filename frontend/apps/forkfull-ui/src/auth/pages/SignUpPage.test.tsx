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

const email = () => screen.getByLabelText('Email')
const username = () => screen.getByLabelText('Username')
const password = () => screen.getByLabelText('Password')
const createAccount = () => screen.getByRole('button', { name: 'Create account' })

describe('SignUpPage', () => {
  it('asks for all three fields when submitted empty, and focuses the email first', async () => {
    const typist = userEvent.setup()
    await renderAccountPage('/sign-up', SignUpPage)

    await typist.click(createAccount())

    expect(await screen.findByText('Enter an email like name@example.com.')).toBeTruthy()
    expect(screen.getByText('Choose a username.')).toBeTruthy()
    expect(screen.getByText('Use at least 8 characters.')).toBeTruthy()
    expect(document.activeElement).toBe(email())
  })

  it('creates the account with the email in lower case and the username without spaces', async () => {
    const typist = userEvent.setup()
    const createSpy = vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: true })
    const session = await renderAccountPage('/sign-up', SignUpPage)

    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'Ana Ribeiro')
    await typist.type(password(), 'kx7mq2vz')
    await typist.click(createAccount())

    await vi.waitFor(() => expect(session.startWelcome).toHaveBeenCalledWith({ handle: 'anaribeiro', name: 'anaribeiro' }))
    expect(createSpy).toHaveBeenCalledWith({ email: 'ana@example.com', handle: 'anaribeiro', password: 'kx7mq2vz' })
  })

  it('says the email already has an account, with a link to log in, and focuses the email', async () => {
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'createAccount').mockResolvedValue({ ok: false, reason: 'email-taken' })
    const session = await renderAccountPage('/sign-up', SignUpPage)

    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'kx7mq2vz')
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

    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'kx7mq2vz')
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

    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'kx7mq2vz')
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

    await typist.type(email(), 'ana@example.com')
    await typist.type(username(), 'anaribeiro')
    await typist.type(password(), 'kx7mq2vz')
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

      await typist.type(email(), 'test@example.com')
      await typist.type(username(), 'testuser')
      await typist.type(password(), 'testpass123')

      const results = await axe(document.body)
      expect(results).toHaveNoViolations()
    })

    it('supports keyboard navigation through form', async () => {
      const typist = userEvent.setup()
      await renderAccountPage('/sign-up', SignUpPage)

      // Form should be keyboard navigable
      await typist.tab()
      expect(document.activeElement).toBeTruthy()
      expect(['email', 'username', 'password'].some(id => document.activeElement?.id.includes(id))).toBeTruthy()
    })
  })
})
