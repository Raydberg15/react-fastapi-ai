export interface PlatformIdentity {
  name: string | null
  email: string | null
  roles: string[]
}

/** Display-only identity from the aXet shell; never used for authorization. */
export function readPlatformIdentity(): PlatformIdentity | null {
  if (typeof window === 'undefined') return null
  const user = window.AXET_CONFIG?.user
  if (!user || (!user.name && !user.email && !user.sub)) return null
  return {
    name: user.name ?? null,
    email: user.email ?? null,
    roles: Array.isArray(user.roles) ? user.roles : [],
  }
}

