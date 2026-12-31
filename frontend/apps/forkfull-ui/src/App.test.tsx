// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import { accountService } from './auth/accountService'
import { stubBrowserApis } from './testing/accountPages'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('App', () => {
  it('says so when a cook logs in and out, one message at a time', async () => {
    stubBrowserApis()
    const typist = userEvent.setup()
    vi.spyOn(accountService, 'signIn').mockResolvedValue({ ok: true, user: { handle: 'ana', firstName: 'Ana', lastName: 'Ribeiro' } })
    render(<App />)

    await typist.click(await screen.findByRole('link', { name: 'Log in' }))
    await typist.type(await screen.findByLabelText('Email or username'), 'ana')
    await typist.type(screen.getByLabelText('Password'), 'kx7mq2vz')
    await typist.click(screen.getByRole('button', { name: 'Log in' }))

    // A message can be on screen and, for screen readers, in a status line too.
    expect((await screen.findAllByText('Welcome back, Ana.')).length).toBeGreaterThan(0)

    await typist.click(await screen.findByRole('button', { name: 'Log out' }))

    expect((await screen.findAllByText("You're logged out. See you soon!")).length).toBeGreaterThan(0)
    expect(screen.queryAllByText('Welcome back, Ana.')).toHaveLength(0)
  })
})
