import { ReservationStatusEnum } from "../../../models";
import { Clock, AlertCircle, CheckCircle2, XCircle } from "lucide-react";

export const getStatusBadge = (status: ReservationStatusEnum) => {
  switch (status) {
    case ReservationStatusEnum.CONFIRMED:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="w-3 h-3" /> Confirmada
        </span>
      );
    case ReservationStatusEnum.PENDING:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
          <Clock className="w-3 h-3" /> Pendiente
        </span>
      );
    case ReservationStatusEnum.CANCELLED:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          <XCircle className="w-3 h-3" /> Cancelada
        </span>
      );
    case ReservationStatusEnum.NO_SHOW:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
          <AlertCircle className="w-3 h-3" /> Ausente
        </span>
      );
    case ReservationStatusEnum.ATTENDED:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="w-3 h-3" /> Asistió
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
          {status}
        </span>
      );
  }
};
