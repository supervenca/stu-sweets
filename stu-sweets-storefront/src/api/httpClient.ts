import { ENV } from '@/shared/config/env'

export class ApiError extends Error {
  /** HTTP status; 0 = network error / backend unreachable */
  readonly status: number
  /** zod field errors from the backend, if any */
  readonly details?: Record<string, string[] | undefined>

  constructor(status: number, message: string, details?: Record<string, string[] | undefined>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

type ErrorPayload = { error?: string; details?: Record<string, string[] | undefined> }

async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${ENV.API_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Network error')
  }

  const payload: unknown = response.status === 204 ? null : await response.json().catch(() => null)

  if (!response.ok) {
    const { error, details } = (payload ?? {}) as ErrorPayload
    throw new ApiError(response.status, error ?? response.statusText, details)
  }

  return payload as T
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
}
