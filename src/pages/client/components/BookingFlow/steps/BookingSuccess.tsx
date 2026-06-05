import { CheckCircle2 } from "lucide-react";
import { Reservation } from "../../../../../models";

interface BookingSuccessProps {
  reservation: Reservation;
  onReset: () => void;
}

export function BookingSuccess({ reservation, onReset }: BookingSuccessProps) {
  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-stone-900 mb-2">
        ¡Reserva Confirmada!
      </h2>
      <p className="text-stone-500 mb-8">
        Tu reserva #{reservation.id} ha sido creada con éxito.
      </p>

      <button
        onClick={onReset}
        className="py-3 px-6 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-colors"
      >
        Reservar Otra Cancha
      </button>
    </div>
  );
}
