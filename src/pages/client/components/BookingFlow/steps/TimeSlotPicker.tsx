import { FieldType, Field, BookingIntervalOption, FieldTypeDurationPrice } from "../../../../../models";
import { DurationSelect } from "../components/DurationSelect";
import { DateNavigator } from "../components/DateNavigator";
import { SlotGrid } from "../components/SlotGrid";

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
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">
          Horarios Disponibles para {selectedType.name}
        </h3>
        <button
          onClick={onChangeSport}
          className="text-sm text-emerald-600 font-medium hover:underline"
        >
          Cambiar Deporte
        </button>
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
