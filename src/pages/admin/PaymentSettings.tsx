import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Wallet, CheckCircle2, AlertTriangle, ExternalLink, RefreshCw } from "lucide-react";
import { paymentProviderService } from "../../services/paymentProviderService";
import { PaymentProviderEnum, PaymentProviderStatus } from "../../models";
import { useNotification } from "../../contexts/NotificationContext";

export default function PaymentSettings() {
  const [statuses, setStatuses] = useState<PaymentProviderStatus[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [redirectingTo, setRedirectingTo] = useState<PaymentProviderEnum | null>(null);
  const [activating, setActivating] = useState<PaymentProviderEnum | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { showNotification } = useNotification();

  // Resultado del flujo OAuth: la pasarela redirige de vuelta con
  // ?provider=<pasarela>&connection=connected|error
  useEffect(() => {
    const connection = searchParams.get("connection");
    if (!connection) return;

    const provider = searchParams.get("provider") ?? "la pasarela";

    if (connection === "connected") {
      showNotification("success", "Pagos", `La cuenta de ${provider} fue conectada correctamente.`);
    } else {
      const reason = searchParams.get("reason");
      const description =
        reason === "denied"
          ? "La autorización fue rechazada. Intentá nuevamente."
          : `No se pudo completar la conexión con ${provider}. Intentá nuevamente.`;
      showNotification("error", "Pagos", description);
    }

    // Limpiar los query params para que la notificación no se repita al recargar
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchStatuses = async () => {
    const data = await paymentProviderService.getStatuses();
    setStatuses(data);
  };

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const data = await paymentProviderService.getStatuses();
        if (isMounted) setStatuses(data);
      } catch (error) {
        console.error("Failed to fetch payment provider statuses", error);
        if (isMounted) {
          showNotification("error", "Pagos", "No se pudo obtener el estado de las pasarelas.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async (provider: PaymentProviderEnum, displayName: string) => {
    setRedirectingTo(provider);
    try {
      const { url } = await paymentProviderService.getOAuthUrl(provider);
      window.location.href = url;
    } catch (error) {
      console.error(`Failed to start ${provider} OAuth`, error);
      showNotification("error", "Pagos", `No se pudo iniciar la conexión con ${displayName}. Intentá nuevamente.`);
      setRedirectingTo(null);
    }
  };

  const handleActivate = async (provider: PaymentProviderEnum, displayName: string) => {
    setActivating(provider);
    try {
      await paymentProviderService.activate(provider);
      await fetchStatuses();
      showNotification("success", "Pagos", `${displayName} es ahora la pasarela activa.`);
    } catch (error) {
      console.error(`Failed to activate ${provider}`, error);
      showNotification("error", "Pagos", `No se pudo activar ${displayName}. Intentá nuevamente.`);
    } finally {
      setActivating(null);
    }
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("es-AR", { dateStyle: "long" }).format(new Date(iso));

  const hasActiveProvider = statuses.some((s) => s.is_active);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Pagos</h1>
        <p className="text-stone-500 mt-2">
          Conectá una pasarela de pago para recibir los cobros de las reservas directamente.
          Podés tener varias configuradas, pero sólo una cobra a la vez.
        </p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {!hasActiveProvider && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 text-sm">
              No hay ninguna pasarela activa: los pagos online están deshabilitados.
            </div>
          )}

          {statuses.map((status) => {
            const isRedirecting = redirectingTo === status.provider;
            const isActivating = activating === status.provider;

            return (
              <div
                key={status.provider}
                className={`bg-white p-8 rounded-2xl shadow-sm border ${
                  status.is_active ? "border-emerald-300" : "border-stone-200"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      status.connected
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-amber-100 text-amber-600"
                    }`}
                  >
                    {status.connected ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <AlertTriangle className="w-6 h-6" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-bold text-stone-900">{status.display_name}</h2>
                      {status.is_active && (
                        <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-100 text-emerald-700">
                          Activa
                        </span>
                      )}
                    </div>

                    {status.connected ? (
                      <>
                        <p className="text-stone-600 mt-1">
                          {status.is_active
                            ? `Los pagos online de las reservas se acreditan en tu cuenta de ${status.display_name}.`
                            : "Cuenta conectada, pero no es la pasarela que está cobrando."}
                        </p>

                        <dl className="mt-6 space-y-3 text-sm">
                          {status.account_id && (
                            <div className="flex justify-between border-b border-stone-100 pb-3">
                              <dt className="text-stone-500">Cuenta</dt>
                              <dd className="font-medium text-stone-900">#{status.account_id}</dd>
                            </div>
                          )}
                          {status.live_mode !== null && (
                            <div className="flex justify-between border-b border-stone-100 pb-3">
                              <dt className="text-stone-500">Modo</dt>
                              <dd>
                                <span
                                  className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                                    status.live_mode
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-700"
                                  }`}
                                >
                                  {status.live_mode ? "Producción" : "Prueba"}
                                </span>
                              </dd>
                            </div>
                          )}
                          {status.expires_at && (
                            <div className="flex justify-between border-b border-stone-100 pb-3">
                              <dt className="text-stone-500">Credenciales válidas hasta</dt>
                              <dd className="font-medium text-stone-900">{formatDate(status.expires_at)}</dd>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <dt className="text-stone-500">Pagos online</dt>
                            <dd
                              className={`font-medium ${
                                status.is_active ? "text-emerald-700" : "text-stone-500"
                              }`}
                            >
                              {status.is_active ? "Activos" : "Inactivos"}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-6 flex flex-wrap gap-3">
                          {!status.is_active && (
                            <button
                              onClick={() => handleActivate(status.provider, status.display_name)}
                              disabled={isActivating}
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            >
                              <CheckCircle2 className={`w-4 h-4 ${isActivating ? "animate-pulse" : ""}`} />
                              Usar esta pasarela
                            </button>
                          )}
                          <button
                            onClick={() => handleConnect(status.provider, status.display_name)}
                            disabled={isRedirecting}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-50"
                          >
                            <RefreshCw className={`w-4 h-4 ${isRedirecting ? "animate-spin" : ""}`} />
                            Reconectar cuenta
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-stone-600 mt-1">
                          Para recibir pagos online, conectá tu cuenta de {status.display_name}. Vas a ser
                          redirigido para iniciar sesión y autorizar la conexión — no necesitás ninguna
                          configuración técnica.
                        </p>

                        <button
                          onClick={() => handleConnect(status.provider, status.display_name)}
                          disabled={isRedirecting}
                          className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                        >
                          <Wallet className="w-5 h-5" />
                          {isRedirecting ? `Redirigiendo a ${status.display_name}...` : `Conectar ${status.display_name}`}
                          {!isRedirecting && <ExternalLink className="w-4 h-4" />}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
