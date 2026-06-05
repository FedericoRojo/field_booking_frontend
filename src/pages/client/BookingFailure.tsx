import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle, ArrowRight, RefreshCw } from "lucide-react";

export default function BookingFailure() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const paymentId = searchParams.get("payment_id");
  const externalReference = searchParams.get("external_reference");

  return (
    <div className="max-w-lg mx-auto text-center py-12">
      <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-red-100 flex items-center justify-center">
        <XCircle className="w-10 h-10 text-red-600" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-stone-900 mb-3">
        Pago Fallido
      </h1>
      <p className="text-stone-500 mb-2">
        Tu pago no pudo ser procesado. Tu reserva aún está pendiente.
      </p>
      <p className="text-stone-500 mb-6">
        Puedes intentarlo de nuevo creando una nueva reserva, o contactar a soporte si el
        problema persiste.
      </p>

      {(paymentId || externalReference) && (
        <div className="bg-stone-50 rounded-xl border border-stone-200 p-4 mb-8 inline-block text-left text-sm text-stone-600">
          {paymentId && (
            <p>
              <span className="font-medium text-stone-700">ID de Pago:</span>{" "}
              {paymentId}
            </p>
          )}
          {externalReference && (
            <p className="mt-1">
              <span className="font-medium text-stone-700">Referencia:</span>{" "}
              {externalReference}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Intentar de Nuevo
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 transition-colors"
        >
          Mis Reservas
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
