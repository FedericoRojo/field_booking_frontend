import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar, Clock, MapPin, Check } from "lucide-react";
import { ClientReservationResponse } from "../../../../services/reservationService";
import { StatusBadge } from "./StatusBadge";
import { ReservationActions } from "./ReservationActions";
import { formatTurnPrice } from "../../utils/formatters";
import { isUpcoming as checkIsUpcoming } from "../../utils/reservationHelpers";

interface ReservationCardProps {
  res: ClientReservationResponse;
  onRetryPayment: (id: number) => void;
  onCancel: (id: number) => void;
}

export function ReservationCard({
  res,
  onRetryPayment,
  onCancel,
}: ReservationCardProps) {
  const start = parseISO(res.start_datetime);
  const end = parseISO(res.end_datetime);
  const isUpcoming = checkIsUpcoming(res);
  const { payment_summary: ps } = res;

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all ${isUpcoming ? "border-emerald-200" : "border-stone-200 opacity-75"
        }`}
    >
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-3">
          <StatusBadge status={res.status} />
          <span className="text-xs text-stone-400 font-mono">
            ID: #{res.id}
          </span>
        </div>

        <h3 className="text-xl font-bold text-stone-900 mb-4">
          {res.fieldType.name}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-stone-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-stone-400" />
            {format(start, "EEEE, MMMM d, yyyy", { locale: es })}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-stone-400" />
            {format(start, "HH:mm")} - {format(end, "HH:mm")}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-stone-400" />
            {res.field.name}
          </div>

          {/* Payment breakdown — spans both columns */}
          <div className="col-span-1 sm:col-span-2 mt-2 rounded-xl bg-stone-50 border border-stone-100 px-4 py-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-stone-500">
              <span>Precio total</span>
              <span className="font-semibold text-stone-800">{formatTurnPrice(res.final_price)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-stone-500">Seña</span>
              <span className={`flex items-center gap-1 ${ps.deposit_paid ? "text-emerald-600 font-medium" : "text-amber-600"}`}>
                {formatTurnPrice(ps.deposit_amount)}{" "}
                {ps.deposit_paid ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              </span>
            </div>

            {ps.remaining_amount > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Resto</span>
                <span className={`flex items-center gap-1 ${ps.remaining_paid ? "text-emerald-600 font-medium" : "text-amber-600"}`}>
                  {formatTurnPrice(ps.remaining_amount)}{" "}
                  {ps.remaining_paid ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                </span>
              </div>
            )}

            <div className="flex justify-between border-t border-stone-200 pt-1.5 mt-1">
              <span className="text-stone-500">Total pagado</span>
              <span className="font-bold text-emerald-700">{formatTurnPrice(ps.total_paid)}</span>
            </div>
          </div>
        </div>
      </div>

      <ReservationActions
        res={res}
        onRetryPayment={onRetryPayment}
        onCancel={onCancel}
      />
    </div>
  );
}
