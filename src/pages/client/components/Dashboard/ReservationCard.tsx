import { format, parseISO } from "date-fns";
import { Calendar, Clock, MapPin, DollarSign } from "lucide-react";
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

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all ${
        isUpcoming ? "border-emerald-200" : "border-stone-200 opacity-75"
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
            {format(start, "EEEE, MMMM d, yyyy")}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-stone-400" />
            {format(start, "HH:mm")} - {format(end, "HH:mm")}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-stone-400" />
            {res.field.name}
          </div>
          <div className="flex items-center gap-2 font-semibold text-emerald-700">
            <DollarSign className="w-4 h-4" />
            {formatTurnPrice(res.final_price)}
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
