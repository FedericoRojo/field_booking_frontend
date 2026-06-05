import { format } from "date-fns";
import { Field, BookingIntervalOption, TimeSlotStatusEnum } from "../../../../../models";
import {
  computeFieldSlotsWithBounds,
  computeTimelineBounds,
  computeStepMs,
  computeTimelineMs,
  buildSlotLookupMap,
  buildOccupiedRowsMap
} from "../../../../../utils/timelineUtils";

interface SlotGridProps {
  availableFields: Field[];
  slotsByField: Record<number, BookingIntervalOption[]>;
  onSelectSlot: (slot: BookingIntervalOption, field: Field) => void;
  selectedDate: Date;
}

export function SlotGrid({ availableFields, slotsByField, onSelectSlot, selectedDate }: SlotGridProps) {
  const fieldSlotsWithBounds = computeFieldSlotsWithBounds(slotsByField);
  const { minStartMs, maxEndMs } = computeTimelineBounds(fieldSlotsWithBounds);
  const stepMs = computeStepMs(fieldSlotsWithBounds);
  const timelineMs = computeTimelineMs(minStartMs, maxEndMs, stepMs);
  const slotsByFieldAndStart = buildSlotLookupMap(fieldSlotsWithBounds, availableFields);
  const occupiedRowsByField = buildOccupiedRowsMap(availableFields);

  return (
    <div className="overflow-x-auto border border-stone-200 rounded-xl">
      {availableFields.length > 0 && timelineMs.length > 0 ? (
        <table className="w-full min-w-[700px] border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200">
              <th className="text-left p-3 text-xs font-semibold text-stone-500 border-r border-stone-200 w-28">
                Hora
              </th>
              {availableFields.map((field) => (
                <th key={field.id} className="text-left p-3 text-xs font-semibold text-stone-500 border-r border-stone-200 last:border-r-0">
                  {field.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timelineMs.map((timeMs, rowIndex) => {
              const rowEndMs = Math.min(timeMs + stepMs, maxEndMs ?? (timeMs + stepMs));

              return (
                <tr key={timeMs} className="border-b border-stone-100 last:border-b-0">
                  <td className="p-3 text-sm text-stone-600 font-mono border-r border-stone-100 align-top">
                    {format(new Date(timeMs), "HH:mm")}
                    <div className="text-xs text-stone-400 mt-1">
                      - {format(new Date(rowEndMs), "HH:mm")}
                    </div>
                  </td>

                  {availableFields.map((field) => {
                    const occupied = occupiedRowsByField.get(field.id);
                    if (!occupied) {
                      return null;
                    }

                    if (occupied.has(rowIndex)) {
                      return null;
                    }

                    const slot = slotsByFieldAndStart.get(field.id)?.get(timeMs);
                    let rowSpan = 1;

                    if (slot) {
                      const durationMs = slot.endMs - slot.startMs;
                      const estimatedRowSpan = Math.max(1, Math.ceil(durationMs / stepMs));
                      rowSpan = Math.min(estimatedRowSpan, timelineMs.length - rowIndex);

                      for (let i = 1; i < rowSpan; i += 1) {
                        occupied.add(rowIndex + i);
                      }
                    }

                    const slotCardMinHeight = `${Math.max(56, rowSpan * 56)}px`;

                    if (!slot) {
                      return (
                        <td key={`${field.id}-${timeMs}`} rowSpan={rowSpan} className="p-2 border-r border-stone-100 last:border-r-0 align-top">
                          <div style={{ minHeight: slotCardMinHeight }} className="rounded-lg bg-stone-50 text-stone-300 text-xs flex items-center justify-center">
                            -
                          </div>
                        </td>
                      );
                    }

                    const isPast = slot.startMs <= Date.now();
                    const isOpen = slot.status === TimeSlotStatusEnum.OPEN;
                    const isSelectable = isOpen && !isPast;

                    return (
                      <td key={`${field.id}-${timeMs}`} rowSpan={rowSpan} className="p-2 border-r border-stone-100 last:border-r-0 align-top">
                        <button
                          style={{ minHeight: slotCardMinHeight }}
                          disabled={!isSelectable}
                          onClick={() => onSelectSlot(slot, field)}
                          className={`w-full rounded-lg border text-sm font-semibold transition-colors ${
                            isSelectable
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed"
                          }`}
                        >
                          {isSelectable ? `$${slot.price}` : isPast ? "PASADO" : slot.status}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="text-center py-8 text-stone-500">
          No hay horarios disponibles para {format(selectedDate, "EEEE, MMMM d")}.
        </div>
      )}
    </div>
  );
}
