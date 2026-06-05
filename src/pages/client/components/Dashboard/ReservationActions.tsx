import { ReservationStatusEnum } from "../../../../models";
import { ClientReservationResponse } from "../../../../services/reservationService";
import {
  canCancel as checkCanCancel,
  isUpcoming as checkIsUpcoming,
} from "../../utils/reservationHelpers";

interface ReservationActionsProps {
  res: ClientReservationResponse;
  onRetryPayment: (id: number) => void;
  onCancel: (id: number) => void;
}

export function ReservationActions({
  res,
  onRetryPayment,
  onCancel,
}: ReservationActionsProps) {
  const isUpcoming = checkIsUpcoming(res);
  const canCancel = checkCanCancel(res);

  if (!canCancel) return null;

  return (
    <div className="sm:border-l sm:border-stone-100 sm:pl-6 flex flex-col justify-center gap-2">
      {res.status === ReservationStatusEnum.PENDING && (
        <button
          onClick={() => onRetryPayment(res.id)}
          disabled={!isUpcoming}
          className="w-full sm:w-auto px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed rounded-xl transition-colors shadow-sm"
        >
          Completar Pago
        </button>
      )}
      <button
        onClick={() => onCancel(res.id)}
        disabled={!isUpcoming}
        className="w-full sm:w-auto px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 disabled:opacity-50 disabled:hover:bg-red-50 disabled:cursor-not-allowed rounded-xl transition-colors"
      >
        Cancelar Reserva
      </button>
    </div>
  );
}
