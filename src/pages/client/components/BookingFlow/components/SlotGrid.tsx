import { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Field, BookingIntervalOption, TimeSlotStatusEnum } from "../../../../../models";

const slotStatusLabels: Record<TimeSlotStatusEnum, string> = {
  [TimeSlotStatusEnum.OPEN]: "Disponible",
  [TimeSlotStatusEnum.BOOKED]: "Reservado",
  [TimeSlotStatusEnum.BLOCKED]: "No disponible",
};

interface SlotGridProps {
  availableFields: Field[];
  slotsByField: Record<number, BookingIntervalOption[]>;
  onSelectSlot: (slot: BookingIntervalOption, field: Field) => void;
  selectedDate: Date;
}

export function SlotGrid({ availableFields, slotsByField, onSelectSlot, selectedDate }: SlotGridProps) {
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(
    availableFields[0]?.id ?? null
  );

  // Reset selected field when available fields change (sport/duration/date change)
  useEffect(() => {
    if (availableFields.length > 0) {
      setSelectedFieldId((prev) => {
        // Keep the current selection if it's still available
        if (prev !== null && availableFields.some((f) => f.id === prev)) {
          return prev;
        }
        return availableFields[0].id;
      });
    } else {
      setSelectedFieldId(null);
    }
  }, [availableFields]);

  const selectedField = availableFields.find((f) => f.id === selectedFieldId) ?? null;
  const slots = selectedFieldId !== null ? (slotsByField[selectedFieldId] ?? []) : [];

  const hasSlots = slots.length > 0;

  return (
    <div>
      {/* Court Switcher */}
      {availableFields.length > 1 && (
        <div className="mb-4 text-center">
          <p className="text-sm font-semibold text-stone-700 mb-2">Cancha</p>
          <div className="flex justify-center gap-2 overflow-x-auto pb-1">
            {availableFields.map((field) => {
              const isSelected = field.id === selectedFieldId;
              return (
                <button
                  key={field.id}
                  onClick={() => setSelectedFieldId(field.id)}
                  className={`px-4 py-2 rounded-lg border-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-stone-300 bg-white text-stone-600 hover:border-stone-400 hover:bg-stone-50"
                  }`}
                >
                  {field.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Slot List */}
      <div className="border border-stone-200 rounded-xl overflow-hidden">
        {hasSlots && selectedField ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-stone-50 border-b border-stone-200">
              <span className="text-sm font-bold text-stone-700">Hora</span>
              <span className="text-sm font-bold text-stone-700">{selectedField.name}</span>
            </div>

            {/* Slot rows */}
            <div className="divide-y divide-stone-100">
              {slots.map((slot) => {
                const startTime = format(parseISO(slot.start_datetime), "HH:mm");
                const endTime = format(parseISO(slot.end_datetime), "HH:mm");
                const isPast = parseISO(slot.start_datetime).getTime() <= Date.now();
                const isOpen = slot.status === TimeSlotStatusEnum.OPEN;
                const isSelectable = isOpen && !isPast;

                return (
                  <div
                    key={slot.start_datetime}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <span className="text-sm text-stone-600">
                      {startTime} - {endTime}
                    </span>

                    <button
                      disabled={!isSelectable}
                      onClick={() => onSelectSlot(slot, selectedField)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                        isSelectable
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-stone-200 text-stone-400 cursor-not-allowed"
                      }`}
                    >
                      {isSelectable ? `$${slot.price}` : isPast ? "PASADO" : slotStatusLabels[slot.status]}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center py-8 text-stone-500">
            No hay horarios disponibles para {format(selectedDate, "EEEE, MMMM d", { locale: es })}.
          </div>
        )}
      </div>
    </div>
  );
}
