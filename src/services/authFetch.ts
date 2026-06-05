const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export async function authorizedFetch(path: string, init: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || payload?.message || 'La solicitud falló';
    throw new Error(message);
  }

  return payload;
}
