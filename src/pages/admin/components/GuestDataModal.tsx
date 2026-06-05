import { useState } from 'react';
import { BookingIntervalOption } from '../../../models';
import { reservationService } from '../../../services/reservationService';

interface GuestDataModalProps {
  slot: BookingIntervalOption & { field_id: number; field_name: string };
  onClose: () => void;
  onSuccess: () => void;
}

export const GuestDataModal = ({ slot, onClose, onSuccess }: GuestDataModalProps) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isFixed, setIsFixed] = useState(false);
  const [weeks, setWeeks] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Todos los campos son obligatorios');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (isFixed && weeks > 1) {
        await reservationService.createFixedAdminReservation({
          field_id: slot.field_id,
          start_datetime: slot.start_datetime,
          end_datetime: slot.end_datetime,
          guest_name: name,
          guest_phone: phone,
          weeks: weeks,
        });
      } else {
        await reservationService.createAdminReservation({
          field_id: slot.field_id,
          start_datetime: slot.start_datetime,
          end_datetime: slot.end_datetime,
          guest_name: name,
          guest_phone: phone,
        });
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Error al registrar la reserva');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md border border-stone-200">
        <h2 className="text-xl font-bold mb-4 text-stone-900">Confirmar Reserva Manual</h2>

        <div className="mb-6 text-sm bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2">
          <p className="flex justify-between">
            <span className="text-stone-500">Cancha:</span>
            <span className="font-semibold text-stone-900">{slot.field_name}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-stone-500">Hora:</span>
            <span className="font-semibold text-stone-900">
              {formatTime(slot.start_datetime)} - {formatTime(slot.end_datetime)}
            </span>
          </p>
          <p className="flex justify-between">
            <span className="text-stone-500">Precio Final:</span>
            <span className="font-semibold text-emerald-600">${slot.price}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-stone-700">Nombre del Cliente</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-stone-300 p-2.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="ej. Juan Pérez"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-stone-700">Teléfono del Cliente</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-stone-300 p-2.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="e.g. 555-1234"
              disabled={isSubmitting}
            />
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFixed}
                onChange={(e) => setIsFixed(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded border-stone-300 focus:ring-emerald-500"
                disabled={isSubmitting}
              />
              <span className="text-sm font-medium text-stone-700">¿Querés que este turno sea fijo para varias semanas?</span>
            </label>
            
            {isFixed && (
              <div className="mt-3">
                <label className="block text-sm font-medium mb-1 text-stone-700">Semanas a repetir (incluyendo esta)</label>
                <select
                  value={weeks}
                  onChange={(e) => setWeeks(Number(e.target.value))}
                  className="w-full border border-stone-300 p-2.5 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  disabled={isSubmitting}
                >
                  <option value={1}>1 Semana (Solo este turno)</option>
                  <option value={2}>2 Semanas</option>
                  <option value={3}>3 Semanas</option>
                  <option value={4}>4 Semanas</option>
                </select>
              </div>
            )}
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-stone-600 font-medium hover:bg-stone-100 rounded-xl transition-colors"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 disabled:bg-emerald-300 transition-colors"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Confirmando...' : 'Confirmar Reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
