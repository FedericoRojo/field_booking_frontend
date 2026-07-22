import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { TenantData } from '../models';

interface TenantContextValue {
  tenant: TenantData | null;
  loading: boolean;
  error: boolean;
  /** Vuelve a leer el perfil del tenant desde el backend (p.ej. tras una edición). */
  refresh: () => Promise<void>;
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadTenant = useCallback(async () => {
    try {
      setError(false);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/tenant/profile`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTenant(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTenant();
  }, [loadTenant]);

  return (
    <TenantContext.Provider value={{ tenant, loading, error, refresh: loadTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant debe usarse dentro de TenantProvider');
  return ctx;
}
