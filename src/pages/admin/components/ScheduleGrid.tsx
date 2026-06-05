import { format } from "date-fns";
import { ScheduleData } from "../../../models/schedule";
import { SlotWithBounds } from "../utils/scheduleUtils";
import { SlotCard } from "./SlotCard";

interface ScheduleGridProps {
  fields: ScheduleData['fields'];
  timelineMs: number[];
  slotsByFieldAndStart: Map<number, Map<number, SlotWithBounds>>;
  occupiedRowsByField: Map<number, Set<number>>;
  baseIntervalMinutes: number;
  onSlotClick: (slot: SlotWithBounds) => void;
}

export const ScheduleGrid = ({
  fields,
  timelineMs,
  slotsByFieldAndStart,
  occupiedRowsByField,
  baseIntervalMinutes,
  onSlotClick
}: ScheduleGridProps) => {
  if (fields.length === 0) {
    return (
      <div className="p-12 text-center text-stone-500">
        No hay canchas disponibles.
      </div>
    );
  }

  if (timelineMs.length === 0) {
    return (
      <div className="p-12 text-center text-stone-500">
        No hay horarios disponibles para esta fecha.
      </div>
    );
  }

  return (
    <table className="w-full text-left border-collapse min-w-[800px]">
      <thead>
        <tr className="bg-stone-50 border-b border-stone-200">
          <th className="p-4 font-semibold text-stone-500 text-sm w-24 sticky left-0 bg-stone-50 z-10 border-r border-stone-200">
            Hora
          </th>
          {fields.map(field => (
            <th key={field.id} className="p-4 font-bold text-stone-900 text-center border-r border-stone-200 last:border-r-0 min-w-[200px]">
              {field.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {timelineMs.map((timeMs, rowIndex) => (
          <tr key={timeMs} className="h-20 border-b border-stone-100 last:border-b-0">
            <td className="p-4 whitespace-nowrap font-mono text-sm text-stone-500 sticky left-0 bg-white z-10 border-r border-stone-200">
              {format(new Date(timeMs), 'HH:mm')}
            </td>
            {fields.map(field => {
              const occupied = occupiedRowsByField.get(field.id)!;
              if (occupied.has(rowIndex)) {
                return null;
              }

              const slot = slotsByFieldAndStart.get(field.id)?.get(timeMs);
              let rowSpan = 1;

              if (slot) {
                const durationMinutes = Math.round((slot.endMs - slot.startMs) / 60000);
                const estimatedRowSpan = Math.max(1, Math.ceil(durationMinutes / baseIntervalMinutes));
                rowSpan = Math.min(estimatedRowSpan, timelineMs.length - rowIndex);

                for (let i = 1; i < rowSpan; i += 1) {
                  occupied.add(rowIndex + i);
                }
              }

              const slotCardMinHeight = `${Math.max(80, rowSpan * 80)}px`;

              return (
                <td
                  key={field.id}
                  rowSpan={rowSpan}
                  className="px-2 py-0 border-r border-stone-100 last:border-r-0 align-top"
                >
                  {slot ? (
                    <SlotCard 
                      slot={slot} 
                      minHeight={slotCardMinHeight} 
                      onClick={onSlotClick} 
                    />
                  ) : (
                    <div style={{ minHeight: slotCardMinHeight }} className="w-full"></div>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
