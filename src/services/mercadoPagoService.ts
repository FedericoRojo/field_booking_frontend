import { authorizedFetch } from './authFetch';
import { MpConnectionStatus } from '../models';

export const mercadoPagoService = {
  // Devuelve la URL de autorización de MercadoPago; el navegador debe
  // navegar a ella (window.location.href), no es una llamada AJAX más.
  async getOAuthUrl(): Promise<{ url: string }> {
    return authorizedFetch('/payment/mp/oauth/start', { method: 'GET' }) as Promise<{ url: string }>;
  },

  async getStatus(): Promise<MpConnectionStatus> {
    return authorizedFetch('/payment/mp/status', { method: 'GET' }) as Promise<MpConnectionStatus>;
  },
};
