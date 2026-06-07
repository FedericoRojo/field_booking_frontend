import { addDays, format, startOfDay, subDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTenant } from "../../../../../contexts/TenantContext";

interface DateNavigatorProps {
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
}

export function DateNavigator({ selectedDate, onChangeDate }: DateNavigatorProps) {
  const { tenant } = useTenant();
  const maxDays = tenant?.businessConfig.max_booking_anticipation_days ?? 30;
  const maxDate = addDays(startOfDay(new Date()), maxDays);

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <button
        type="button"
        onClick={() => onChangeDate(subDays(selectedDate, 1))}
        disabled={startOfDay(selectedDate).getTime() <= startOfDay(new Date()).getTime()}
        className="p-2 rounded-lg border border-stone-300 text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-stone-50"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <input
        type="date"
        value={format(selectedDate, "yyyy-MM-dd")}
        min={format(startOfDay(new Date()), "yyyy-MM-dd")}
        max={format(maxDate, "yyyy-MM-dd")}
        onChange={(e) => {
          let nextDate = e.target.value
            ? new Date(`${e.target.value}T00:00:00`)
            : startOfDay(new Date());

          if (nextDate.getTime() > maxDate.getTime()) {
            nextDate = maxDate;
          }

          onChangeDate(nextDate);
        }}
        className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700"
      />

      <button
        type="button"
        onClick={() => onChangeDate(addDays(selectedDate, 1))}
        disabled={startOfDay(addDays(selectedDate, 1)).getTime() > maxDate.getTime()}
        className="p-2 rounded-lg border border-stone-300 text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-stone-50"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
