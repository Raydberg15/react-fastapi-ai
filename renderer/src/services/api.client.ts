import { getApiUrl } from '../config/api.ts'

export interface HealthResponse {
  status: string
  service: string
  version?: string
}

export interface VersionResponse {
  name: string
  version: string
}

interface ApiEnvelope<T> {
  statusCode: number
  data?: T
  error?: string | { code?: string; message?: string }
}

export class ApiHttpError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiHttpError'
    this.status = status
  }
}

/** The platform may store the access token as a string or a JSON object. */
export function extractAccessToken(raw: string | null): string | null {
  if (!raw?.trim()) return null
  const value = raw.trim()
  if (!value.startsWith('{')) return value
  try {
    const token = JSON.parse(value) as { access_token?: unknown }
    return typeof token.access_token === 'string' && token.access_token.trim()
      ? token.access_token.trim()
      : null
  } catch {
    return null
  }
}

function platformToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return extractAccessToken(window.localStorage.getItem('access_token'))
  } catch {
    return null
  }
}

function readableError(response: Response, body: unknown): string {
  if (body && typeof body === 'object') {
    const payload = body as { error?: string | { message?: string }; detail?: string }
    const value = typeof payload.error === 'string' ? payload.error : payload.error?.message
    if (value) return `HTTP ${response.status}: ${value}`
    if (typeof payload.detail === 'string') return `HTTP ${response.status}: ${payload.detail}`
  }
  if (response.status === 401) return 'HTTP 401: sesión ausente o no reconocida por el Gateway'
  if (response.status === 403) return 'HTTP 403: acceso denegado'
  return `HTTP ${response.status}: ${response.statusText || 'error de API'}`
}

/** HTTP client shared by the health check and method/action requests. */
export async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = getApiUrl(path)
  const headers = new Headers(init.headers)
  const token = platformToken()
  // Never forward a token to another origin, even if a runtime URL changes.
  const sameOrigin = typeof window !== 'undefined' && new URL(url).origin === window.location.origin
  if (sameOrigin && token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (!headers.has('Accept')) headers.set('Accept', 'application/json')

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: init.credentials ?? 'same-origin',
  })

  const bodyText = await response.text()
  let body: unknown = null
  if (bodyText) {
    try {
      body = JSON.parse(bodyText) as unknown
    } catch {
      if (!response.ok) throw new ApiHttpError(`HTTP ${response.status}: respuesta no JSON`, response.status)
      throw new ApiHttpError('La API devolvió una respuesta no JSON', response.status)
    }
  }
  if (!response.ok) throw new ApiHttpError(readableError(response, body), response.status)
  return body as T
}

export function getHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/backend/api/health')
}

export function getVersion(): Promise<VersionResponse> {
  return requestJson<VersionResponse>('/backend/api/version')
}

export async function postAction<T>(method: string, action: string, data: object = {}): Promise<T> {
  const traceId = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}`
  const response = await requestJson<ApiEnvelope<T>>('/backend/api/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-trace-id': traceId },
    body: JSON.stringify({ method, action, data }),
  })
  if (response.error || response.statusCode >= 400) {
    const message = typeof response.error === 'string'
      ? response.error
      : response.error?.message || 'Acción de backend fallida'
    throw new ApiHttpError(message, response.statusCode || 500)
  }
  return response.data as T
}
