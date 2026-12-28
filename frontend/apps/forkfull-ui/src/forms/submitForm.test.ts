import { describe, expect, it } from 'vitest'

import { submitForm, SubmitRefused } from './submitForm'

describe('submitForm', () => {
  it('ends quietly when the submit was refused', async () => {
    const handleSubmit = () => Promise.reject(new SubmitRefused('invalid-credentials'))
    await expect(submitForm({ handleSubmit })).resolves.toBeUndefined()
  })

  it('passes on any other error', async () => {
    const bug = new Error('bug')
    await expect(submitForm({ handleSubmit: () => Promise.reject(bug) })).rejects.toBe(bug)
  })
})
