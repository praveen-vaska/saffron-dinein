// Keep auth token strictly in JS memory (never localStorage/sessionStorage)
let inMemoryAuthToken: string | null = null;
const guestCartSessionId = (() => {
  try {
    const existing = window.localStorage.getItem('se_guest_cart_id');
    if (existing && existing.length >= 8) return existing;
    const generated = `guest_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem('se_guest_cart_id', generated);
    return generated;
  } catch {
    return `guest_${Math.random().toString(36).slice(2, 12)}`;
  }
})();

export function setAuthToken(token: string | null) {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

export function getCartSessionHeader(): string {
  return guestCartSessionId;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('x-cart-session', guestCartSessionId);
  if (inMemoryAuthToken) {
    headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  return data as T;
}
