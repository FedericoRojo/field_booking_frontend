import { useState, useEffect } from "react";
import { metricsService, DailyMetrics } from "../../services/metricsService";
import { DollarSign, CreditCard, Activity, CalendarDays, Wallet } from "lucide-react";

export default function MetricsDashboard() {
  const [period, setPeriod] = useState<"today" | "month">("today");
  const [metrics, setMetrics] = useState<DailyMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchMetrics() {
      setLoading(true);
      try {
        const now = new Date();
        let startDate: string;
        let endDate: string;

        if (period === "today") {
          const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
          const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          startDate = todayStart.toISOString();
          endDate = todayEnd.toISOString();
        } else {
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
          const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
          startDate = monthStart.toISOString();
          endDate = monthEnd.toISOString();
        }

        const data = await metricsService.getMetrics(startDate, endDate);
        if (isMounted) {
          setMetrics(data);
        }
      } catch (error) {
        console.error("Failed to fetch metrics", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchMetrics();

    return () => {
      isMounted = false;
    };
  }, [period]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Métricas e Ingresos
          </h1>
          <p className="text-stone-500 mt-2">
            Resumen de reservas completadas e ingresos recaudados.
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
          <button
            onClick={() => setPeriod("today")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${period === "today"
              ? "bg-white text-emerald-700 shadow-sm"
              : "text-stone-500 hover:text-stone-700"
              }`}
          >
            Hoy
          </button>
          <button
            onClick={() => setPeriod("month")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${period === "month"
              ? "bg-white text-emerald-700 shadow-sm"
              : "text-stone-500 hover:text-stone-700"
              }`}
          >
            Este Mes
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : metrics ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Revenue */}
          <div className="bg-emerald-600 rounded-2xl shadow-sm p-6 text-white flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-500/50 p-2 rounded-xl">
                <DollarSign className="w-6 h-6 text-emerald-50" />
              </div>
              <h3 className="font-medium text-emerald-50">Ingresos Totales</h3>
            </div>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics.total_collected)}
            </div>
          </div>

          {/* Online Payments */}
          <div className="bg-white border border-stone-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-50 p-2 rounded-xl border border-blue-100">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-medium text-stone-600">Pagos Online</h3>
            </div>
            <div className="text-2xl font-bold text-stone-900">
              {formatCurrency(metrics.collection_by_method.online)}
            </div>
          </div>

          {/* Cash Payments */}
          <div className="bg-white border border-stone-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-amber-50 p-2 rounded-xl border border-amber-100">
                <Wallet className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="font-medium text-stone-600">Pagos en Efectivo</h3>
            </div>
            <div className="text-2xl font-bold text-stone-900">
              {formatCurrency(metrics.collection_by_method.cash)}
            </div>
          </div>

          {/* Played Reservations */}
          <div className="bg-white border border-stone-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-50 p-2 rounded-xl border border-purple-100">
                <CalendarDays className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-medium text-stone-600">Turnos Jugados</h3>
            </div>
            <div className="text-3xl font-bold text-stone-900 flex items-baseline gap-2">
              {metrics.total_reservations_played}
              <span className="text-sm font-medium text-stone-400">turnos</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-stone-500">
          No hay datos disponibles para el período seleccionado.
        </div>
      )}
    </div>
  );
}
