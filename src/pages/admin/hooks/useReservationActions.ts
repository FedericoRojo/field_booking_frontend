import { ReservationStatusEnum } from "../../../models";
import { reservationService } from "../../../services/reservationService";

export const useReservationActions = (reload: () => Promise<void>) => {
  const handleStatusChange = async (
    id: number,
    status: ReservationStatusEnum,
  ) => {
    if (confirm(`Are you sure you want to change status to ${status}?`)) {
      try {
        await reservationService.updateReservationStatus(id, status);
        await reload();
      } catch (error) {
        console.error("Failed to update status", error);
        alert("Failed to update reservation status.");
      }
    }
  };

  return { handleStatusChange };
};
