import { useState } from 'react';
import { useBookingEngine } from '../../hooks/useBookingEngine';
import { TimeSlotPicker } from '../client/components/BookingFlow/steps/TimeSlotPicker';
import { GuestDataModal } from './components/GuestDataModal';
import { Clock, CreditCard } from 'lucide-react';
import { BookingIntervalOption, Field } from '../../models';

export default function ManualReservations() {
  const {
    fieldTypes,
    selectedType,
    availableFields,
    selectedDate,
    durationPrices,
    selectedDurationMinutes,
    slotsByField,
    loading,
    handleSelectType,
    handleChangeDate,
    handleChangeDuration,
    refreshSlots,
    clearSelection
  } = useBookingEngine();

  const [selectedSlot, setSelectedSlot] = useState<(BookingIntervalOption & { field_id: number; field_name: string }) | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSlotSelect = (slot: BookingIntervalOption, field: Field) => {
    setSelectedSlot({
      ...slot,
      field_id: field.id,
      field_name: field.name,
    });
    setIsModalOpen(true);
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setSelectedSlot(null);
    refreshSlots();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Reserva Manual
        </h1>
        <p className="text-stone-500 mt-2">
          Crea reservas manualmente en nombre de los clientes. Estas reservas omitirán la pasarela de pago.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 md:p-8">
        {loading && !selectedType ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          </div>
        ) : !selectedType ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fieldTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => handleSelectType(type)}
                className="flex flex-col items-start p-6 rounded-xl border-2 border-stone-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all text-left group"
              >
                <h3 className="text-xl font-bold text-stone-900 group-hover:text-emerald-700">
                  {type.name}
                </h3>
                <div className="mt-4 flex items-center gap-4 text-sm text-stone-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" /> Múltiples duraciones
                  </span>
                  <span className="flex items-center gap-1">
                    <CreditCard className="w-4 h-4" /> Precios variables
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="relative">
            {loading && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
              </div>
            )}
            <TimeSlotPicker
              selectedType={selectedType}
              durationPrices={durationPrices}
              selectedDurationMinutes={selectedDurationMinutes}
              selectedDate={selectedDate}
              availableFields={availableFields}
              slotsByField={slotsByField}
              onChangeSport={clearSelection}
              onChangeDuration={handleChangeDuration}
              onChangeDate={handleChangeDate}
              onSelectSlot={handleSlotSelect}
            />
          </div>
        )}
      </div>

      {isModalOpen && selectedSlot && (
        <GuestDataModal
          slot={selectedSlot}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleModalSuccess}
        />
      )}
    </div>
  );
}
