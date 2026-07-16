import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Wallet, CheckCircle2, AlertTriangle, ExternalLink, RefreshCw } from "lucide-react";
import { mercadoPagoService } from "../../services/mercadoPagoService";
import { MpConnectionStatus } from "../../models";
import { useNotification } from "../../contexts/NotificationContext";

export default function PaymentSettings() {
  const [status, setStatus] = useState<MpConnectionStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [redirecting, setRedirecting] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const { showNotification } = useNotification();

  // Resultado del flujo OAuth: MP redirige de vuelta con ?mp=connected|error
  useEffect(() => {
    const mpResult = searchParams.get("mp");
    if (!mpResult) return;

    if (mpResult === "connected") {
      showNotification("success", "MercadoPago", "Tu cuenta de MercadoPago fue conectada correctamente.");
    } else {
      const reason = searchParams.get("reason");
      const description =
        reason === "denied"
          ? "La autorización fue rechazada. Intentá nuevamente."
          : "No se pudo completar la conexión con MercadoPago. Intentá nuevamente.";
      showNotification("error", "MercadoPago", description);
    }

    // Limpiar los query params para que la notificación no se repita al recargar
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchStatus() {
      try {
        const data = await mercadoPagoService.getStatus();
        if (isMounted) setStatus(data);
      } catch (error) {
        console.error("Failed to fetch MercadoPago status", error);
        if (isMounted) {
          showNotification("error", "MercadoPago", "No se pudo obtener el estado de la conexión.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchStatus();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async () => {
    setRedirecting(true);
    try {
      const { url } = await mercadoPagoService.getOAuthUrl();
      window.location.href = url;
    } catch (error) {
      console.error("Failed to start MercadoPago OAuth", error);
      showNotification("error", "MercadoPago", "No se pudo iniciar la conexión. Intentá nuevamente.");
      setRedirecting(false);
    }
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("es-AR", { dateStyle: "long" }).format(new Date(iso));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Pagos</h1>
        <p className="text-stone-500 mt-2">
          Conectá tu cuenta de MercadoPago para recibir los pagos de las reservas directamente.
        </p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin" />
        </div>
      ) : status?.connected ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-stone-900">Cuenta conectada</h2>
              <p className="text-stone-600 mt-1">
                Los pagos online de las reservas se acreditan en tu cuenta de MercadoPago.
              </p>

              <dl className="mt-6 space-y-3 text-sm">
                {status.mp_user_id && (
                  <div className="flex justify-between border-b border-stone-100 pb-3">
                    <dt className="text-stone-500">Cuenta de MercadoPago</dt>
                    <dd className="font-medium text-stone-900">#{status.mp_user_id}</dd>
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
                    className={`font-medium ${status.is_active ? "text-emerald-700" : "text-red-600"}`}
                  >
                    {status.is_active ? "Activos" : "Inactivos"}
                  </dd>
                </div>
              </dl>

              <button
                onClick={handleConnect}
                disabled={redirecting}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${redirecting ? "animate-spin" : ""}`} />
                Reconectar cuenta
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-stone-900">Sin cuenta conectada</h2>
              <p className="text-stone-600 mt-1">
                Para recibir pagos online, conectá tu cuenta de MercadoPago. Vas a ser redirigido a
                MercadoPago para iniciar sesión y autorizar la conexión — no necesitás ninguna
                configuración técnica.
              </p>

              <button
                onClick={handleConnect}
                disabled={redirecting}
                className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                <Wallet className="w-5 h-5" />
                {redirecting ? "Redirigiendo a MercadoPago..." : "Conectar MercadoPago"}
                {!redirecting && <ExternalLink className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
