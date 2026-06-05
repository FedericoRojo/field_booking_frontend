import { useAuth } from "../../../contexts/AuthContext";
import { reservationService } from "../../../services/reservationService";
import { useNotification } from "../../../contexts/NotificationContext";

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

  const handleCancel = async (id: number) => {
    if (!user) return;
    if (window.confirm("Are you sure you want to cancel this reservation?")) {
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
    } catch (error) {
      console.error(error);
      showNotification(
        "error",
        "Error al reintentar pago",
        "No se pudo procesar el pago. Intentá de nuevo más tarde.",
      );
      setLoading(false);
    }
  };

  return {
    handleCancel,
    handleRetryPayment,
  };
}
