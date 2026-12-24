import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { statusChangeNotice } from './statusChangeNotice'

describe('statusChangeNotice', () => {
  it('says only what changed when its server was told', () => {
    expect(statusChangeNotice(makeCreditUnion({ status: 'DEACTIVATED', backendStatus: 'ONLINE' }))).toEqual({
      text: 'TARKWA CREDIT UNION deactivated.',
      tone: 'success',
    })
  })

  it('warns when its server missed a deactivation', () => {
    expect(statusChangeNotice(makeCreditUnion({ status: 'DEACTIVATED', backendStatus: 'OFFLINE' }))).toEqual({
      text: 'TARKWA CREDIT UNION deactivated. Its server couldn’t be told, so its staff may still be able to sign in there.',
      tone: 'warning',
    })
  })

  it('warns when its server missed an activation', () => {
    expect(statusChangeNotice(makeCreditUnion({ status: 'ACTIVE', backendStatus: 'OFFLINE' })).text).toContain(
      'its apps may still show the suspended screen',
    )
  })
})
