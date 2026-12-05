import { API_BASE_URL } from '../config/apiConfig'
import { ApiError } from './ApiError'
import type { ApiErrorBody } from './ApiErrorBody'
import { NetworkError } from './NetworkError'

const JSON_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
}

export async function postJson<TResponse>(path: string, body: unknown): Promise<TResponse> {
  const response = await sendRequest(path, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorBody(response))
  }
  return (await response.json()) as TResponse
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
