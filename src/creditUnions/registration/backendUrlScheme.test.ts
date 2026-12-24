import { afterEach, describe, expect, it, vi } from 'vitest'

const URL_FIELD = 'creditUnion.backendBaseUrl'

// The setting is read once, when the module loads, so each case loads a fresh copy.
async function validatorWithSetting(value: string | undefined) {
  vi.stubEnv('VITE_ALLOW_INSECURE_BACKEND_URLS', value)
  vi.resetModules()
  const module = await import('./validateRegistrationField')
  return module.validateRegistrationField
}

describe('the server address scheme', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('accepts only https:// when the setting is off', async () => {
    const validate = await validatorWithSetting(undefined)

    expect(validate(URL_FIELD, 'https://api.tarkwacu.com')).toBeUndefined()
    expect(validate(URL_FIELD, 'http://localhost:8081')).toBe(
      'Enter a full address starting with https://, for example https://api.tarkwacu.com.',
    )
  })

  it('accepts http:// and still https:// when the setting is true', async () => {
    const validate = await validatorWithSetting('true')

    expect(validate(URL_FIELD, 'http://localhost:8081')).toBeUndefined()
    expect(validate(URL_FIELD, 'HTTP://192.168.1.20:8081')).toBeUndefined()
    expect(validate(URL_FIELD, 'https://api.tarkwacu.com')).toBeUndefined()
    expect(validate(URL_FIELD, 'ftp://api.tarkwacu.com')).toBe(
      'Enter a full address starting with https:// or http://, for example https://api.tarkwacu.com.',
    )
  })

  it('stays off for any value other than exactly "true"', async () => {
    const validate = await validatorWithSetting('yes')

    expect(validate(URL_FIELD, 'http://localhost:8081')).toBeTypeOf('string')
  })
})
