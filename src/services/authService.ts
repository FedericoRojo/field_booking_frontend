import { User } from '../models';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type AuthResponse = {
  result: User;
};

async function parseAuthResponse(response: Response): Promise<AuthResponse> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || payload?.message || 'La solicitud de autenticación falló';
    throw new Error(message);
  }

  if (!payload?.result) {
    throw new Error('Respuesta de autenticación inválida');
  }

  return payload as AuthResponse;
}

export const authService = {
  async login(email: string, password: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const { result } = await parseAuthResponse(response);
    return result;
  },

  async register(data: { name: string; email: string; phone: string; password: string }): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      }),
    });

    const { result } = await parseAuthResponse(response);

    return {
      ...result,
      phone: result.phone ?? data.phone,
    };
  },

  async fetchMe(): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include',
    });

    const { result } = await parseAuthResponse(response);
    return result;
  },

  async logout(): Promise<void> {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.error || 'Error al solicitar el restablecimiento de contraseña');
    }

    return payload as { message: string };
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.error || 'Error al restablecer la contraseña');
    }

    return payload as { message: string };
  },

  async updateProfile(data: { name: string; phone: string }): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const { result } = await parseAuthResponse(response);
    return result;
  },
};
