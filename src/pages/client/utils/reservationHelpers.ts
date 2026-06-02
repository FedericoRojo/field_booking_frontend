import { parseISO } from "date-fns";
import { ReservationStatusEnum } from "../../../models";
import { ClientReservationResponse } from "../../../services/reservationService";

export const isUpcoming = (res: ClientReservationResponse): boolean => {
  const start = parseISO(res.start_datetime);
  return (
    start > new Date() &&
    res.status !== ReservationStatusEnum.CANCELLED
  );
};

export const canCancel = (res: ClientReservationResponse): boolean => {
  return res.status === ReservationStatusEnum.PENDING;
};
