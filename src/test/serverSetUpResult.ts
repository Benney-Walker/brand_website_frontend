import type { ServerSetUpResult } from '../provisioning/ServerSetUpResult'
import { makeCreditUnion } from './makeCreditUnion'

export const SETUP_CODE = 'K7MQ-3XWP-9HDA'

export function serverSetUpResult(overrides: Partial<ServerSetUpResult> = {}): ServerSetUpResult {
  return {
    creditUnion: makeCreditUnion(),
    setupCode: SETUP_CODE,
    staffId: '900001',
    administratorAlreadyExisted: false,
    setupCodeSmsSent: true,
    ...overrides,
  }
}
