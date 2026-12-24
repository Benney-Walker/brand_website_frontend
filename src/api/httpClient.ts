import { API_BASE_URL } from '../config/apiConfig'
import { ApiError } from './ApiError'
import type { ApiErrorBody } from './ApiErrorBody'
import type { JsonRequest } from './JsonRequest'
import { NetworkError } from './NetworkError'

const HTTP_NO_CONTENT = 204

export async function requestJson<TResponse>(request: JsonRequest): Promise<TResponse> {
  const response = await sendRequest(request.path, {
    method: request.method,
    headers: buildHeaders(request),
    body: request.body === undefined ? undefined : JSON.stringify(request.body),
    credentials: request.withCredentials === true ? 'include' : 'same-origin',
  })
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorBody(response))
  }
  if (response.status === HTTP_NO_CONTENT) {
    return undefined as TResponse
  }
  return (await response.json()) as TResponse
}

// For the sign-in calls: the browser sends and stores the refresh-token cookie with these.
export function postWithCredentials<TResponse>(path: string, body?: unknown): Promise<TResponse> {
  return requestJson<TResponse>({ method: 'POST', path, body, withCredentials: true })
}

function buildHeaders(request: JsonRequest): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (request.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (request.accessToken !== undefined) {
    headers.Authorization = `Bearer ${request.accessToken}`
  }
  return headers
}

async function sendRequest(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}${path}`, init)
  } catch (error) {
    throw new NetworkError(error)
  }
}

async function readErrorBody(response: Response): Promise<ApiErrorBody | null> {
  try {
    return (await response.json()) as ApiErrorBody
  } catch (error) {
    // A proxy or gateway can answer with HTML. The status code alone still tells the caller what happened.
    console.warn(`Error response ${response.status} had no JSON body`, error)
    return null
  }
}
