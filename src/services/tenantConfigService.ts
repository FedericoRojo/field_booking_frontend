import { authorizedFetch } from './authFetch';

export interface TenantPublicConfig {
  deposit_percentage: number;
  is_active: boolean;
}

export const tenantConfigService = {
  async getPublicConfig(): Promise<TenantPublicConfig> {
    const data = await authorizedFetch('/tenant-payment-config/public', { method: 'GET' });
    return data as TenantPublicConfig;
  },
};
