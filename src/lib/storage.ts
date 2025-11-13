

export function uid(prefix = 'id'): string {
  const rnd = Math.random().toString(36).slice(2, 8)
  const ts = Date.now().toString(36)
  return `${prefix}_${ts}_${rnd}`
}

export function getCurrentUserId(): string | undefined {
  const ls: Storage | undefined = (globalThis as any).localStorage
  if (!ls) return undefined
  try {
    const raw = ls.getItem('tb_user')
    if (raw) {
      const u = JSON.parse(raw)
      if (u && (u.id || u.userId)) return String(u.id ?? u.userId)
    }
  } catch {}
  return ls.getItem('tb_current_user') || undefined
}

export function setCurrentUserId(id?: string) {
  const ls: Storage | undefined = (globalThis as any).localStorage
  if (!ls) return
  if (!id) ls.removeItem('tb_current_user')
  else ls.setItem('tb_current_user', id)
}

export function setAuth(user: any, token?: string) {
  const ls: Storage | undefined = (globalThis as any).localStorage
  if (!ls) return
  if (token) ls.setItem('tb_auth_token', token)
  ls.setItem('tb_user', JSON.stringify(user))
  const id = String(user?.id ?? user?.userId ?? '')
  if (id) ls.setItem('tb_current_user', id)
}

export function getAuthToken(): string | undefined {
  const ls: Storage | undefined = (globalThis as any).localStorage
  if (!ls) return undefined
  return ls.getItem('tb_auth_token') || undefined
}

export function getCurrentUser(): any | undefined {
  const ls: Storage | undefined = (globalThis as any).localStorage
  if (!ls) return undefined
  const raw = ls.getItem('tb_user')
  if (!raw) return undefined
  try { return JSON.parse(raw) } catch { return undefined }
}

export function clearAuth() {
  const ls: Storage | undefined = (globalThis as any).localStorage
  if (!ls) return
  ls.removeItem('tb_auth_token')
  ls.removeItem('tb_user')
  ls.removeItem('tb_current_user')
}