import { ROUTE_PATHS } from './routePaths'

const INTERNAL_PATH_PREFIX = '/'
const PROTOCOL_RELATIVE_PREFIX = '//'

// Only same-site paths are accepted, so crafted router state can't send a user to another site.
export function readRedirectTarget(state: unknown): string {
  if (typeof state !== 'object' || state === null) {
    return ROUTE_PATHS.dashboard
  }
  const { from } = state as Record<string, unknown>
  if (typeof from !== 'string' || !isInternalPath(from) || from === ROUTE_PATHS.login) {
    return ROUTE_PATHS.dashboard
  }
  return from
}

function isInternalPath(path: string): boolean {
  return path.startsWith(INTERNAL_PATH_PREFIX) && !path.startsWith(PROTOCOL_RELATIVE_PREFIX)
}
