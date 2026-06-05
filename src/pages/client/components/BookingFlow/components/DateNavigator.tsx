import { addDays, format, startOfDay, subDays } from "date-fns";

interface DateNavigatorProps {
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
}

export function DateNavigator({ selectedDate, onChangeDate }: DateNavigatorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <button
        type="button"
        onClick={() => onChangeDate(subDays(selectedDate, 1))}
        disabled={startOfDay(selectedDate).getTime() <= startOfDay(new Date()).getTime()}
        className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-stone-50"
      >
        Día Anterior
      </button>

      <input
        type="date"
        value={format(selectedDate, "yyyy-MM-dd")}
        min={format(startOfDay(new Date()), "yyyy-MM-dd")}
        onChange={(e) => {
          const nextDate = e.target.value
            ? new Date(`${e.target.value}T00:00:00`)
            : startOfDay(new Date());
          onChangeDate(nextDate);
        }}
        className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700"
      />

      <button
        type="button"
        onClick={() => onChangeDate(addDays(selectedDate, 1))}
        className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700 hover:bg-stone-50"
      >
        Día Siguiente
      </button>

      <span className="text-sm text-stone-500 ml-1">
        {format(selectedDate, "EEEE, MMMM d")}
      </span>
    </div>
  );
}
