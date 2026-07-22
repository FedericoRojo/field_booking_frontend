import { TenantProfile, TenantBusinessConfig } from '../models';
import { authorizedFetch } from './authFetch';

export type UpdateTenantProfileInput = {
  name: string;
  address: string | null;
  phone: string | null;
};

export type UpdateTenantBusinessConfigInput = {
  min_booking_anticipation_minutes: number;
  max_booking_anticipation_days: number;
  min_cancellation_hours: number;
  deposit_percentage: number;
};

export const tenantService = {
  async updateProfile(data: UpdateTenantProfileInput): Promise<TenantProfile> {
    const updated = await authorizedFetch('/tenant/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return updated as TenantProfile;
  },

  async updateBusinessConfig(
    data: UpdateTenantBusinessConfigInput,
  ): Promise<TenantBusinessConfig> {
    const updated = await authorizedFetch('/tenant/business-config', {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return updated as TenantBusinessConfig;
  },
};
