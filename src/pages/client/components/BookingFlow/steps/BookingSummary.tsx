import { MapPin, Calendar as CalendarIcon } from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { FieldType, BookingIntervalOption } from "../../../../../models";
import { PriceBreakdown } from "../components/PriceBreakdown";
import { RedirectOverlay } from "../components/RedirectOverlay";

interface BookingSummaryProps {
  selectedSlot: (BookingIntervalOption & { field_id: number; field_name: string });
  selectedType: FieldType;
  depositPercentage: number;
  redirecting: boolean;
  onConfirm: () => void;
  onBack: () => void;
}

export function BookingSummary({
  selectedSlot,
  selectedType,
  depositPercentage,
  redirecting,
  onConfirm,
  onBack
}: BookingSummaryProps) {
  if (redirecting) {
    return (
      <div className="max-w-md mx-auto">
        <RedirectOverlay />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-stone-50 rounded-xl p-6 border border-stone-200 mb-6">
        <h3 className="text-lg font-bold text-stone-900 mb-4 border-b border-stone-200 pb-4">
          Resumen de la Reserva
        </h3>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-stone-400 mt-0.5" />
            <div>
              <p className="text-sm text-stone-500 font-medium">Deporte y Cancha</p>
              <p className="text-base font-semibold text-stone-900">
                {selectedType.name} - {selectedSlot.field_name}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarIcon className="w-5 h-5 text-stone-400 mt-0.5" />
            <div>
              <p className="text-sm text-stone-500 font-medium">Fecha y Hora</p>
              <p className="text-base font-semibold text-stone-900">
                {format(parseISO(selectedSlot.start_datetime), "EEEE, MMMM d, yyyy", { locale: es })}
              </p>
              <p className="text-stone-600">
                {format(parseISO(selectedSlot.start_datetime), "HH:mm")} -{" "}
                {format(parseISO(selectedSlot.end_datetime), "HH:mm")}
              </p>
            </div>
          </div>
        </div>

        <PriceBreakdown price={selectedSlot.price} depositPercentage={depositPercentage} />
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 py-3 px-4 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 transition-colors"
        >
          Atrás
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
        >
          Confirmar Reserva
        </button>
      </div>
    </div>
  );
}
