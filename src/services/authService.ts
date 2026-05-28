import { RoleEnum, User } from '../models';
import { authorizedFetch } from './authFetch';


const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';
const users: User[] = [];


type AuthResponse = {
  result: User;
  token: string;
  expiresIn: string;
};

function normalizeToken(token: string): string {
  return token.replace(/^Bearer\s+/i, '');
}

async function parseAuthResponse(response: Response): Promise<AuthResponse> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || payload?.message || 'Authentication request failed';
    throw new Error(message);
  }

  if (!payload?.result) {
    throw new Error('Invalid authentication response');
  }

  return payload as AuthResponse;
}

export const authService = {
  async login(email: string, password: string): Promise<User> {
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const { result, token } = await parseAuthResponse(response);
    
    localStorage.setItem('auth_token', normalizeToken(token));

    return result;
  },

  async register(data: { name: string; email: string; phone: string; password: string }): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      }),
    });

    const { result, token } = await parseAuthResponse(response);
    localStorage.setItem('auth_token', normalizeToken(token));

    return {
      ...result,
      phone: result.phone ?? data.phone,
    };
  },

  async googleLogin(googleData: { email: string; name: string; picture?: string }): Promise<User> {
    let user = users.find(u => u.email === googleData.email);

    if (!user) {
      user = {
        id: Math.max(...users.map(u => u.id), 0) + 1,
        role_id: RoleEnum.BASIC,
        name: googleData.name,
        email: googleData.email,
        is_reliable: true,
        created_at: new Date().toISOString(),
      };
      users.push(user);
    }
    return user;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.error || 'Failed to request password reset');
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
      throw new Error(payload?.error || 'Failed to reset password');
    }

    return payload as { message: string };
  }
};
