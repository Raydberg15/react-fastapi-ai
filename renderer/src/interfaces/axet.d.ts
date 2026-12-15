/** Optional metadata injected by the aXet SPA App runtime. */
export interface AxetRuntimeUser {
  sub?: string
  email?: string
  name?: string
  roles?: string[]
}

export interface AxetRuntimeConfig {
  appId?: string
  basePath?: string
  flowsBaseUrl?: string
  authEnabled?: boolean
  user?: AxetRuntimeUser | null
}

declare global {
  interface Window {
    AXET_CONFIG?: AxetRuntimeConfig
  }
}
