import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";

interface DateNavigatorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
}

export const DateNavigator = ({ date, onPrev, onNext }: DateNavigatorProps) => {
  return (
    <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-stone-200 shadow-sm">
      <button
        onClick={onPrev}
        className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-colors"
      >
        &larr;
      </button>
      <div className="flex items-center gap-2 px-4 font-semibold text-stone-900">
        <CalendarIcon className="w-5 h-5 text-emerald-600" />
        {format(date, "MMM d, yyyy", { locale: es })}
      </div>
      <button
        onClick={onNext}
        className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-colors"
      >
        &rarr;
      </button>
    </div>
  );
};
