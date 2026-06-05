import { Calendar } from "lucide-react";

export function EmptyState() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-12 text-center">
      <Calendar className="w-12 h-12 text-stone-300 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-stone-900">
        Aún no hay reservas
      </h3>
      <p className="text-stone-500 mt-1">
        Todavía no has reservado ninguna cancha.
      </p>
    </div>
  );
}
