import { ReservationStatusEnum } from "../../../models";
import { ScheduleData } from "../../../models/schedule";
import PaymentDetails from "../../../components/admin/PaymentDetails";
import { getStatusBadge } from "../utils/statusUtils";

interface ReservationInfoCardProps {
  reservation: NonNullable<ScheduleData['timeSlots'][number]['reservation']>;
  isSlotStarted: boolean;
  onStatusChange: (id: number, status: ReservationStatusEnum) => void;
  onPaymentUpdated?: () => void;
}

export const ReservationInfoCard = ({ reservation, isSlotStarted, onStatusChange, onPaymentUpdated }: ReservationInfoCardProps) => (
  <div className="bg-white rounded-xl p-5 border border-stone-200 shadow-sm">
    <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-4">Información de la Reserva</h4>
    <div className="flex items-center gap-4 mb-5">
      <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
        {reservation.user.name.charAt(0)}
      </div>
      <div>
        <div className="font-bold text-stone-900 text-lg">{reservation.user.name}</div>
        <div className="text-sm text-stone-500">{reservation.user.phone || reservation.user.email}</div>
      </div>
    </div>
    <div className="mb-5">
      {getStatusBadge(reservation.status)}
    </div>

    <PaymentDetails
      reservationId={reservation.id}
      finalPrice={reservation.final_price}
      onPaymentUpdated={onPaymentUpdated}
    />

    <div className="flex flex-wrap gap-2 pt-5 border-t border-stone-100">
      {reservation.status !== ReservationStatusEnum.CANCELLED && !isSlotStarted && (
        <button
          onClick={() => onStatusChange(reservation.id, ReservationStatusEnum.CANCELLED)}
          className="flex-1 py-2.5 px-3 text-sm font-semibold bg-red-50 text-red-700 hover:bg-red-100 rounded-xl transition-colors"
        >
          Cancelar
        </button>
      )}
      {reservation.status !== ReservationStatusEnum.CANCELLED && isSlotStarted && (
        <button
          onClick={() => onStatusChange(reservation.id, ReservationStatusEnum.NO_SHOW)}
          className="flex-1 py-2.5 px-3 text-sm font-semibold bg-stone-500 text-white hover:bg-stone-600 rounded-xl transition-colors"
        >
          No Asistió
        </button>
      )}
    </div>
  </div>
);
