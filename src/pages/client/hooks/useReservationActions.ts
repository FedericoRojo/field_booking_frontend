import { useAuth } from "../../../contexts/AuthContext";
import { reservationService } from "../../../services/reservationService";
import { useNotification } from "../../../contexts/NotificationContext";
import { useConfirm } from "../../../contexts/ConfirmContext";

interface UseReservationActionsProps {
  page: number;
  loadReservations: (targetPage: number) => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export function useReservationActions({
  page,
  loadReservations,
  setLoading,
}: UseReservationActionsProps) {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const confirm = useConfirm();

  const handleCancel = async (id: number) => {
    if (!user) return;
    const isConfirmed = await confirm("Are you sure you want to cancel this reservation?", "Cancelar Reserva", "danger");
    if (isConfirmed) {
      try {
        await reservationService.cancelMyReservation(id);
        await loadReservations(page);
      } catch (error) {
        console.error(error);
        showNotification(
          "error",
          "Error al cancelar",
          "No se pudo cancelar la reserva. Intentá de nuevo.",
        );
      }
    }
  };

  const handleRetryPayment = async (id: number) => {
    if (!user) return;
    try {
      setLoading(true);
      const { preferenceUrl } = await reservationService.retryPayment(id);
      if (preferenceUrl) {
        window.location.href = preferenceUrl;
      }
    } catch (error: any) {
      console.error(error);
      const msg = error?.message || "";
      if (msg.toLowerCase().includes("cancelada") || msg.toLowerCase().includes("ya no está disponible")) {
        showNotification(
          "error",
          "Reserva cancelada",
          msg || "La reserva fue cancelada por inactividad. Por favor, creá una nueva.",
        );
        await loadReservations(page);
      } else {
        showNotification(
          "error",
          "Error al reintentar pago",
          "No se pudo procesar el pago. Intentá de nuevo más tarde.",
        );
      }
      setLoading(false);
    }
  };

  return {
    handleCancel,
    handleRetryPayment,
  };
}
