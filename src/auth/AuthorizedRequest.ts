import type { JsonRequest } from '../api/JsonRequest'

// Sends a request as the signed-in staff member; the access token is added for the caller.
export type AuthorizedRequest = <TResponse>(request: Omit<JsonRequest, 'accessToken'>) => Promise<TResponse>
