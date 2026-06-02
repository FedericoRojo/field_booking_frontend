import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import {
  reservationService,
  type ClientReservationResponse,
} from "../../../services/reservationService";
import { PAGE_SIZE } from "../utils/constants";

export function useReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<ClientReservationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadReservations = useCallback(
    async (targetPage: number) => {
      if (!user) return;
      setLoading(true);
      try {
        const result = await reservationService.getMyReservations(targetPage, PAGE_SIZE);
        setReservations(result.data);
        setPage(result.page);
        setTotalPages(Math.max(1, Math.ceil(result.total / result.limit)));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (user) {
      loadReservations(1);
    }
  }, [user, loadReservations]);

  return {
    reservations,
    loading,
    setLoading,
    page,
    totalPages,
    loadReservations,
  };
}
