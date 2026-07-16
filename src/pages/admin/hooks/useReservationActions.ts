import { ReservationStatusEnum } from "../../../models";
import { reservationService } from "../../../services/reservationService";
import { useNotification } from "../../../contexts/NotificationContext";
import { useConfirm } from "../../../contexts/ConfirmContext";

const reservationStatusLabels: Record<ReservationStatusEnum, string> = {
  [ReservationStatusEnum.PENDING]: "Pendiente",
  [ReservationStatusEnum.CONFIRMED]: "Confirmada",
  [ReservationStatusEnum.CANCELLED]: "Cancelada",
  [ReservationStatusEnum.NO_SHOW]: "Ausente",
  [ReservationStatusEnum.ATTENDED]: "Asistió",
};

export const useReservationActions = (reload: () => Promise<void>) => {
  const { showNotification } = useNotification();
  const confirm = useConfirm();

  const handleStatusChange = async (
    id: number,
    status: ReservationStatusEnum,
  ) => {
    const isConfirmed = await confirm(`¿Estás seguro que querés cambiar el estado a ${reservationStatusLabels[status]}?`, "Cambiar Estado", "warning");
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
