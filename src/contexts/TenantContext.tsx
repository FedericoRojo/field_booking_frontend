import { createContext, useContext, useEffect, useState } from 'react';

interface TenantProfile {
  name: string;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  timezone: string;
}

interface TenantBusinessConfig {
  min_booking_anticipation_minutes: number;
  max_booking_anticipation_days: number;
  min_cancellation_hours: number;
  deposit_percentage: number;
}

interface TenantData {
  profile: TenantProfile;
  businessConfig: TenantBusinessConfig;
  is_active: boolean;
}

interface TenantContextValue {
  tenant: TenantData | null;
  loading: boolean;
  error: boolean;
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/tenant/profile`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => setTenant(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <TenantContext.Provider value={{ tenant, loading, error }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant debe usarse dentro de TenantProvider');
  return ctx;
}
