import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useReservations } from "./hooks/useReservations";
import { useReservationActions } from "./hooks/useReservationActions";
import { EmptyState } from "./components/Dashboard/EmptyState";
import { LoadingSpinner } from "./components/Dashboard/LoadingSpinner";
import { ReservationCard } from "./components/Dashboard/ReservationCard";
import { PaginationControls } from "./components/Dashboard/PaginationControls";
import { ReservationFilter } from "./components/Dashboard/ReservationFilter";

export default function ClientDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const {
    reservations,
    loading,
    setLoading,
    page,
    totalPages,
    loadReservations,
    statusFilter,
    setStatusFilter,
  } = useReservations();

  const { handleCancel, handleRetryPayment } = useReservationActions({
    page,
    loadReservations,
    setLoading,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Mis Reservas
        </h1>
        <p className="text-stone-500 mt-2">
          Revisa y administra tus reservas próximas y pasadas.
        </p>
      </div>

      <ReservationFilter
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        loadReservations={loadReservations}
      />

      {loading ? (
        <LoadingSpinner />
      ) : reservations.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="space-y-4">
            {reservations.map((res) => (
              <ReservationCard
                key={res.id}
                res={res}
                onRetryPayment={handleRetryPayment}
                onCancel={handleCancel}
              />
            ))}
          </div>

          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPageChange={loadReservations}
          />
        </>
      )}
    </div>
  );
}
