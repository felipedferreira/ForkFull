// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { UNAVAILABLE_TEXT } from '../../components/FormError'
import { renderAccountPage } from '../../testing/accountPages'
import { accountService } from '../accountService'
import { LogInPage } from './LogInPage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const ident = () => screen.getByLabelText('Email or username')
const password = () => screen.getByLabelText('Password')
const logIn = () => screen.getByRole('button', { name: 'Log in' })

describe('LogInPage', () => {
  it('asks for both fields when submitted empty, and focuses the first', async () => {
    const typist = userEvent.setup()
    await renderAccountPage('/sign-in', LogInPage)

    await typist.click(logIn())

    expect(await screen.findByText('Enter your email or username.')).toBeTruthy()
    expect(screen.getByText('Enter your password.')).toBeTruthy()
    expect(document.activeElement).toBe(ident())
  })

  it('asks only for the password when the username is filled in', async () => {
    const typist = userEvent.setup()
    await renderAccountPage('/sign-in', LogInPage)

    await typist.type(ident(), 'ana')
    await typist.click(logIn())

    expect(await screen.findByText('Enter your password.')).toBeTruthy()
    expect(screen.queryByText('Enter your email or username.')).toBeNull()
    expect(ident().getAttribute('value')).toBe('ana')
    expect(document.activeElement).toBe(password())
  })

  it('says the details do not match, and focuses the password', async () => {
    const typist = userEvent.setup()
    const signIn = vi.spyOn(accountService, 'signIn').mockResolvedValue({ ok: false, reason: 'invalid-credentials' })
    const session = await renderAccountPage('/sign-in', LogInPage)

    await typist.type(ident(), 'ana')
    await typist.type(password(), 'wrong-pass')
    await typist.click(logIn())

    expect(await screen.findByText("That doesn't match an account. Check both and try again.")).toBeTruthy()
    expect(signIn).toHaveBeenCalledWith('ana', 'wrong-pass', true)
    expect(session.completeSignIn).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(password())
  })

  it('logs in with the username trimmed, and keeps the cook signed in by default', async () => {
    const typist = userEvent.setup()
    const user = { handle: 'ana', firstName: 'Ana', lastName: 'Ribeiro' }
    const signIn = vi.spyOn(accountService, 'signIn').mockResolvedValue({ ok: true, user })
    const session = await renderAccountPage('/sign-in', LogInPage)

    await typist.type(ident(), '  ana  ')
    await typist.type(password(), 'kx7mq2vz')
    await typist.click(logIn())

    await vi.waitFor(() => expect(session.completeSignIn).toHaveBeenCalledWith(user))
    expect(signIn).toHaveBeenCalledWith('ana', 'kx7mq2vz', true)
  })

  it('sends one request when Log in is pressed again while it is running', async () => {
    const typist = userEvent.setup()
    let finish: () => void = () => {}
    const finished = new Promise<void>((resolve) => {
      finish = resolve
    })
    const signIn = vi.spyOn(accountService, 'signIn').mockImplementation(async () => {
      await finished
      return { ok: false, reason: 'invalid-credentials' }
    })
    await renderAccountPage('/sign-in', LogInPage)

    await typist.type(ident(), 'ana')
    await typist.type(password(), 'kx7mq2vz')
    await typist.click(logIn())
    await typist.click(await screen.findByRole('button', { name: 'Logging in…' }))
    finish()

    await screen.findByText("That doesn't match an account. Check both and try again.")
    expect(signIn).toHaveBeenCalledTimes(1)
  })

  it('offers to try again when the service cannot be reached', async () => {
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'signIn').mockResolvedValue({ ok: false, reason: 'unavailable' })
    await renderAccountPage('/sign-in', LogInPage)

    await typist.type(ident(), 'ana')
    await typist.type(password(), 'kx7mq2vz')
    await typist.click(logIn())

    expect(await screen.findByText(UNAVAILABLE_TEXT)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
    expect(ident().getAttribute('value')).toBe('ana')
  })
})
