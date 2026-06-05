import React from "react";
import { Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { ReservationStatusEnum } from "../../../models";

export interface StatusConfig {
  label: string;
  className: string;
  icon?: React.ReactNode;
}

export const statusConfigMap: Record<ReservationStatusEnum, StatusConfig> = {
  [ReservationStatusEnum.CONFIRMED]: {
    label: "Confirmada",
    className: "bg-emerald-100 text-emerald-800",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  [ReservationStatusEnum.PENDING]: {
    label: "Pendiente",
    className: "bg-amber-100 text-amber-800",
    icon: <Clock className="w-3 h-3" />,
  },
  [ReservationStatusEnum.CANCELLED]: {
    label: "Cancelada",
    className: "bg-red-100 text-red-800",
    icon: <XCircle className="w-3 h-3" />,
  },
  [ReservationStatusEnum.NO_SHOW]: {
    label: "Ausente",
    className: "bg-stone-100 text-stone-800",
    icon: <AlertCircle className="w-3 h-3" />,
  },
  [ReservationStatusEnum.ATTENDED]: {
    label: "Asistió",
    className: "bg-emerald-100 text-emerald-800",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
};
