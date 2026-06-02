import { useAuth } from "../../../contexts/AuthContext";
import { reservationService } from "../../../services/reservationService";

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

  const handleCancel = async (id: number) => {
    if (!user) return;
    if (window.confirm("Are you sure you want to cancel this reservation?")) {
      try {
        await reservationService.cancelMyReservation(id);
        await loadReservations(page);
      } catch (error) {
        console.error(error);
        window.alert("Could not cancel reservation");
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
      window.alert("Could not retry payment. Please try again later.");
      setLoading(false);
    }
  };

  return {
    handleCancel,
    handleRetryPayment,
  };
}
