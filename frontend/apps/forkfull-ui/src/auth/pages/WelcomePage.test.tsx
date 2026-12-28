// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { fakeSession, renderAccountPage } from '../../testing/accountPages'
import { accountService } from '../accountService'
import { WelcomePage } from './WelcomePage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const renderWelcome = () =>
  renderAccountPage('/welcome', WelcomePage, fakeSession({ user: { handle: 'ana', name: 'ana' } }))

const cuisine = (name: string) => screen.getByRole('button', { name })
const pressed = (name: string) => cuisine(name).getAttribute('aria-pressed')
const save = () => screen.getByRole('button', { name: 'Save and start' })

describe('WelcomePage', () => {
  it('saves the name and only the cuisines still picked', async () => {
    const typist = userEvent.setup()
    const saveProfile = vi.spyOn(accountService, 'saveProfile').mockResolvedValue({ ok: true })
    const session = await renderWelcome()

    await typist.type(screen.getByLabelText(/Your name/), 'Ana Ribeiro')
    await typist.click(cuisine('Korean'))
    await typist.click(cuisine('Baking'))
    await typist.click(cuisine('Korean'))

    expect(pressed('Korean')).toBe('false')
    expect(pressed('Baking')).toBe('true')

    await typist.click(save())

    await vi.waitFor(() => expect(session.finishWelcome).toHaveBeenCalledWith('Ana Ribeiro'))
    expect(saveProfile).toHaveBeenCalledWith({ name: 'Ana Ribeiro', cuisines: ['Baking'] })
  })

  it('names the group of cuisines, and reaches each one with Tab', async () => {
    const typist = userEvent.setup()
    await renderWelcome()

    expect(screen.getByRole('group', { name: /What do you love to cook/ })).toBeTruthy()

    cuisine('Brazilian').focus()
    await typist.keyboard(' ')
    await typist.tab()

    expect(pressed('Brazilian')).toBe('true')
    expect(document.activeElement).toBe(cuisine('West African'))
  })

  it('treats saving nothing as skipping', async () => {
    const typist = userEvent.setup()
    const saveProfile = vi.spyOn(accountService, 'saveProfile')
    const session = await renderWelcome()

    await typist.click(save())

    expect(session.finishWelcome).toHaveBeenCalledWith()
    expect(saveProfile).not.toHaveBeenCalled()
  })
})
