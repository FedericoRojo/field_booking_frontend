import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  reservationService,
  type ClientReservationResponse,
} from "../../services/reservationService";
import {
  ReservationStatusEnum,
} from "../../models";
import { format, parseISO } from "date-fns";
import {
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  XCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [reservations, setReservations] = useState<ClientReservationResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReservations = async () => {
    if (!user) return;
    setLoading(true);
    const data = await reservationService.getMyReservations();
    // Sort by date descending
    data.sort(
      (a, b) =>
        new Date(b.start_datetime).getTime() -
        new Date(a.start_datetime).getTime(),
    );
    setReservations(data);
    setLoading(false);
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadReservations();
  }, [user, navigate]);

  const handleCancel = async (id: number) => {
    if (!user) return;
    if (confirm("Are you sure you want to cancel this reservation?")) {
      try {
        await reservationService.cancelMyReservation(id);
        await loadReservations();
      } catch (error) {
        console.error(error);
        alert("Could not cancel reservation");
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
      alert("Could not retry payment. Please try again later.");
      setLoading(false);
    }
  };

  const getStatusBadge = (status: ReservationStatusEnum) => {
    switch (status) {
      case ReservationStatusEnum.CONFIRMED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Confirmed
          </span>
        );
      case ReservationStatusEnum.PENDING:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case ReservationStatusEnum.CANCELLED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      case ReservationStatusEnum.NO_SHOW:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
            <AlertCircle className="w-3 h-3" /> No Show
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
            {status}
          </span>
        );
    }
  };

  const formatTurnPrice = (value: number) => {
    const normalized = Number(value);
    if (!Number.isFinite(normalized)) return "-";
    return `$${normalized.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          My Reservations
        </h1>
        <p className="text-stone-500 mt-2">
          View and manage your upcoming and past bookings.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : reservations.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-12 text-center">
          <Calendar className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-stone-900">
            No reservations yet
          </h3>
          <p className="text-stone-500 mt-1">
            You haven't booked any fields yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((res) => {
            const start = parseISO(res.start_datetime);
            const end = parseISO(res.end_datetime);
            const isUpcoming =
              start > new Date() &&
              res.status !== ReservationStatusEnum.CANCELLED;
            const canCancel =
              res.status === ReservationStatusEnum.PENDING ||
              res.status === ReservationStatusEnum.CONFIRMED;

            return (
              <div
                key={res.id}
                className={`bg-white rounded-2xl shadow-sm border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all ${isUpcoming ? "border-emerald-200" : "border-stone-200 opacity-75"}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    {getStatusBadge(res.status)}
                    <span className="text-xs text-stone-400 font-mono">
                      ID: #{res.id}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-stone-900 mb-4">
                    {res.fieldType.name}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-stone-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-stone-400" />
                      {format(start, "EEEE, MMMM d, yyyy")}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-stone-400" />
                      {format(start, "HH:mm")} - {format(end, "HH:mm")}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-stone-400" />
                      {res.field.name}
                    </div>
                    <div className="flex items-center gap-2 font-semibold text-emerald-700">
                      <DollarSign className="w-4 h-4" />
                      {formatTurnPrice(res.final_price)}
                    </div>
                  </div>
                </div>

                {canCancel && isUpcoming && (
                  <div className="sm:border-l sm:border-stone-100 sm:pl-6 flex flex-col justify-center gap-2">
                    {res.status === ReservationStatusEnum.PENDING && (
                      <button
                        onClick={() => handleRetryPayment(res.id)}
                        className="w-full sm:w-auto px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-sm"
                      >
                        Complete Payment
                      </button>
                    )}
                    <button
                      onClick={() => handleCancel(res.id)}
                      className="w-full sm:w-auto px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                    >
                      Cancel Booking
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
