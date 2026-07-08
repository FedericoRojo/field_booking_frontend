import { FieldType, Field, BookingIntervalOption, FieldTypeDurationPrice } from "../../../../../models";
import { DurationSelect } from "../components/DurationSelect";
import { DateNavigator } from "../components/DateNavigator";
import { SlotGrid } from "../components/SlotGrid";
import { ArrowLeft } from 'lucide-react'

interface TimeSlotPickerProps {
  selectedType: FieldType;
  durationPrices: FieldTypeDurationPrice[];
  selectedDurationMinutes: number;
  selectedDate: Date;
  availableFields: Field[];
  slotsByField: Record<number, BookingIntervalOption[]>;
  onChangeSport: () => void;
  onChangeDuration: (duration: number) => void;
  onChangeDate: (date: Date) => void;
  onSelectSlot: (slot: BookingIntervalOption, field: Field) => void;
}

export function TimeSlotPicker({
  selectedType,
  durationPrices,
  selectedDurationMinutes,
  selectedDate,
  availableFields,
  slotsByField,
  onChangeSport,
  onChangeDuration,
  onChangeDate,
  onSelectSlot
}: TimeSlotPickerProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          onClick={onChangeSport}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-md hover:bg-emerald-100 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Cambiar Deporte
        </button>
        <h3 className="text-lg font-semibold">
          Horarios Disponibles para {selectedType.name}
        </h3>
      </div>

      <div className="flex flex-col items-center w-full">

        <DurationSelect
          durationPrices={durationPrices}
          selectedDurationMinutes={selectedDurationMinutes}
          onChangeDuration={onChangeDuration}
        />

        <DateNavigator
          selectedDate={selectedDate}
          onChangeDate={onChangeDate}
        />
      </div>

      <SlotGrid
        availableFields={availableFields}
        slotsByField={slotsByField}
        onSelectSlot={onSelectSlot}
        selectedDate={selectedDate}
      />
    </div>
  );
}
