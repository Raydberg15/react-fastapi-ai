/** Resolve the public Flows host at runtime, not at Vite build time. */
export function resolveApiBaseUrl(flowsBaseUrl?: string, origin = ''): string {
  const candidate = flowsBaseUrl?.trim()
  if (candidate) {
    try {
      const url = new URL(candidate, origin || 'http://localhost')
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return url.href.replace(/\/+$/, '')
      }
    } catch {
      // Fall back to same-origin when injected config is unavailable or invalid.
    }
  }
  return origin.replace(/\/+$/, '')
}

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return ''
  return resolveApiBaseUrl(window.AXET_CONFIG?.flowsBaseUrl, window.location.origin)
}

export function getApiUrl(path: string): string {
  if (!path.startsWith('/backend/api/')) {
    throw new Error('Solo se permiten rutas de la API /backend/api/')
  }
  return `${getApiBaseUrl()}${path}`
}
