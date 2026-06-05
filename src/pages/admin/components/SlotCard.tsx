import { format, parseISO } from "date-fns";
import { Clock } from "lucide-react";
import { ReservationStatusEnum } from "../../../models";
import { SlotWithBounds } from "../utils/scheduleUtils";
import { getStatusBadge } from "../utils/statusUtils";

interface SlotCardProps {
  slot: SlotWithBounds;
  minHeight: string;
  onClick: (slot: SlotWithBounds) => void;
}

export const SlotCard = ({ slot, minHeight, onClick }: SlotCardProps) => {
  let bgColorClass = 'bg-white border-stone-200';
  if (slot.reservation) {
    if (slot.reservation.status === ReservationStatusEnum.CONFIRMED) {
      bgColorClass = 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 cursor-pointer';
    } else if (slot.reservation.status === ReservationStatusEnum.PENDING) {
      bgColorClass = 'bg-amber-50 border-amber-200 hover:bg-amber-100 cursor-pointer';
    } else if (slot.reservation.status === ReservationStatusEnum.CANCELLED) {
      bgColorClass = 'bg-red-50 border-red-200 hover:bg-red-100 opacity-75 cursor-pointer';
    } else {
      bgColorClass = 'bg-stone-50 border-stone-200 hover:bg-stone-100 cursor-pointer';
    }
  }

  return (
    <div
      onClick={() => {
        if (slot.reservation) {
          onClick(slot);
        }
      }}
      style={{ minHeight }}
      className={`w-full p-3 rounded-xl transition-all border flex flex-col justify-between ${bgColorClass}`}
    >
      <div className="text-xs font-semibold text-stone-500 mb-1.5 flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {format(parseISO(slot.start_datetime), 'HH:mm')} - {format(parseISO(slot.end_datetime), 'HH:mm')}
      </div>
      {slot.reservation ? (
        <div>
          <div className="font-bold text-stone-900 truncate">{slot.reservation.user.name}</div>
          <div className="mt-2">{getStatusBadge(slot.reservation.status)}</div>
        </div>
      ) : (
        <div className="font-medium text-emerald-600 text-sm">Disponible</div>
      )}
    </div>
  );
};
