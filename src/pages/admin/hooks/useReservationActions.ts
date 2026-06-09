import { ReservationStatusEnum } from "../../../models";
import { reservationService } from "../../../services/reservationService";
import { useNotification } from "../../../contexts/NotificationContext";
import { useConfirm } from "../../../contexts/ConfirmContext";

export const useReservationActions = (reload: () => Promise<void>) => {
  const { showNotification } = useNotification();
  const confirm = useConfirm();

  const handleStatusChange = async (
    id: number,
    status: ReservationStatusEnum,
  ) => {
    const isConfirmed = await confirm(`Are you sure you want to change status to ${status}?`, "Cambiar Estado", "warning");
    if (isConfirmed) {
      try {
        await reservationService.updateReservationStatus(id, status);
        await reload();
      } catch (error) {
        console.error("Failed to update status", error);
        showNotification(
          "error",
          "Error al actualizar estado",
          "No se pudo cambiar el estado de la reserva. Intentá de nuevo.",
        );
      }
    }
  };

  return { handleStatusChange };
};
