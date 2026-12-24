import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { setRefreshCookie } from './refreshCookie'

beforeEach(() => {
  // Expected failures log warnings by design; keep test output readable.
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  setRefreshCookie(false)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// jsdom has no <dialog> behaviour yet; this stand-in opens and closes it like a browser would.
if (typeof HTMLDialogElement !== 'undefined' && !('showModal' in HTMLDialogElement.prototype)) {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true
    },
    close(this: HTMLDialogElement) {
      this.open = false
    },
  })
}
