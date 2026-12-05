const DEFAULT_API_BASE_URL = 'http://localhost:8080'
const TRAILING_SLASHES = /\/+$/

// Vite inlines VITE_* values at build time, so each environment needs its own build.
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL).replace(
  TRAILING_SLASHES,
  '',
)

export const API_V1_PATH = '/api/v1'
