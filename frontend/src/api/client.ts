import { config } from '../config'
import type { ApiError } from '../types/venue'

const TOKEN_KEY = 'spotted_token' // where the login token is stored (handoff doc, section 5.4)

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else {
    localStorage.removeItem(TOKEN_KEY)
    try {
      localStorage.removeItem('spotted_mock_current_user')
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-changed'))
  }
}

// Every failed API call throws this, so screens handle errors in one way.
export class ApiRequestError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    if (config.useMocks) {
    // Loaded only in mock mode, so the mock code stays out of normal use.
    const { mockRequest } = await import('../mocks/router')
    return mockRequest<T>(path, options)
  }
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${config.apiUrl}${path}`, { ...options, headers })
  } catch {
    // The request never reached the server (backend down, no network, CORS).
    throw new ApiRequestError(0, 'NETWORK_ERROR', 'Cannot reach the server. Please try again.')
  }

  if (response.status === 204) return undefined as T // success with no body (deletes)

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    const apiError = body as ApiError | null
    if (response.status === 401) setToken(null) // an expired or invalid token is cleared
    throw new ApiRequestError(
      response.status,
      apiError?.error?.code ?? 'INTERNAL_ERROR',
      apiError?.error?.message ?? 'Something went wrong. Please try again.',
    )
  }

  return body as T
}