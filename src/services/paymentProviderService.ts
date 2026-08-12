import { authorizedFetch } from './authFetch';
import { PaymentProviderEnum, PaymentProviderStatus } from '../models';

export const paymentProviderService = {
  // Una entrada por pasarela soportada, conectada o no.
  async getStatuses(): Promise<PaymentProviderStatus[]> {
    return authorizedFetch('/payment/providers', { method: 'GET' }) as Promise<PaymentProviderStatus[]>;
  },

  // Devuelve la URL de autorización de la pasarela; el navegador debe navegar
  // a ella (window.location.href), no es una llamada AJAX más.
  async getOAuthUrl(provider: PaymentProviderEnum): Promise<{ url: string }> {
    return authorizedFetch(`/payment/providers/${provider}/oauth/start`, { method: 'GET' }) as Promise<{ url: string }>;
  },

  // Deja esta pasarela como la única activa para el tenant.
  async activate(provider: PaymentProviderEnum): Promise<{ provider: PaymentProviderEnum; is_active: boolean }> {
    return authorizedFetch(`/payment/providers/${provider}/activate`, {
      method: 'POST',
    }) as Promise<{ provider: PaymentProviderEnum; is_active: boolean }>;
  },
};
