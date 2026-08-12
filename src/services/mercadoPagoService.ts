import { PaymentProviderEnum, PaymentProviderStatus } from '../models';
import { paymentProviderService } from './paymentProviderService';

/**
 * @deprecated Usar `paymentProviderService`, que trabaja con cualquier pasarela.
 * Este envoltorio queda sólo para no romper importaciones existentes y fija
 * MercadoPago como pasarela.
 */
export const mercadoPagoService = {
  async getOAuthUrl(): Promise<{ url: string }> {
    return paymentProviderService.getOAuthUrl(PaymentProviderEnum.MERCADO_PAGO);
  },

  async getStatus(): Promise<PaymentProviderStatus | null> {
    const statuses = await paymentProviderService.getStatuses();
    return statuses.find((s) => s.provider === PaymentProviderEnum.MERCADO_PAGO) ?? null;
  },
};
