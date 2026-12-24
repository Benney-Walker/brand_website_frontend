import { describe, expect, it, vi } from 'vitest'
import { shareInFlight } from './shareInFlight'

describe('shareInFlight', () => {
  it('starts the task once for calls made while it runs', async () => {
    let finish: (value: string) => void = () => undefined
    const start = vi.fn(() => new Promise<string>((resolve) => (finish = resolve)))
    const shared = shareInFlight(start)

    const first = shared()
    const second = shared()
    finish('token')

    expect(await first).toBe('token')
    expect(await second).toBe('token')
    expect(start).toHaveBeenCalledTimes(1)
  })

  it('starts again once the last run has finished, even after a failure', async () => {
    const start = vi.fn().mockRejectedValueOnce(new Error('refused')).mockResolvedValueOnce('token')
    const shared = shareInFlight(start)

    await expect(shared()).rejects.toThrow('refused')
    expect(await shared()).toBe('token')
    expect(start).toHaveBeenCalledTimes(2)
  })
})
