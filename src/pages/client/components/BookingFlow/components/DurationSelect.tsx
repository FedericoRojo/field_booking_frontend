import { FieldTypeDurationPrice } from "../../../../../models";

interface DurationSelectProps {
  durationPrices: FieldTypeDurationPrice[];
  selectedDurationMinutes: number;
  onChangeDuration: (duration: number) => void;
}

export function DurationSelect({ durationPrices, selectedDurationMinutes, onChangeDuration }: DurationSelectProps) {
  if (durationPrices.length <= 1) return <></>
  else return (
    <div className="mb-3">
      <select
        value={selectedDurationMinutes}
        onChange={(e) => onChangeDuration(Number(e.target.value))}
        className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700"
      >
        {durationPrices.map((durationPrice) => (
          <option key={durationPrice.id} value={durationPrice.slot_duration_minutes}>
            {durationPrice.slot_duration_minutes} min (${durationPrice.price_per_slot})
          </option>
        ))}
      </select>
    </div>
  );
}
