import { useState, useEffect } from "react";
import { Availability, Field } from "../../models";
import { Calendar, Plus, Edit2, Trash2 } from "lucide-react";
import {
  addWeeks,
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfWeek,
  subWeeks,
} from "date-fns";
import { es } from "date-fns/locale";
import BulkAvailabilityForm from "../../components/admin/BulkAvailabilityForm";
import { availabilityService } from "../../services/availabilityService";
import { useNotification } from "../../contexts/NotificationContext";
import { useConfirm } from "../../contexts/ConfirmContext";

export default function AvailabilityPricing() {
  const { showNotification } = useNotification();
  const confirm = useConfirm();
  const [availabilities, setAvailabilities] = useState<
    (Availability & { field: Field })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [deletingAvailabilityId, setDeletingAvailabilityId] = useState<number | null>(null);
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [editingAvailability, setEditingAvailability] = useState<(Availability & { field: Field }) | null>(null);
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");
  const [weekStart, setWeekStart] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );

  const toLocalTimeInputValue = (iso: string) =>
    format(parseISO(iso), "HH:mm");

  const mergeOriginalDateWithTime = (originalIso: string, time: string) => {
    const originalDate = format(parseISO(originalIso), "yyyy-MM-dd");
    return `${originalDate}T${time}`;
  };

  const weekDays = eachDayOfInterval({
    start: weekStart,
    end: endOfWeek(weekStart, { weekStartsOn: 1 }),
  });

  const fields = Array.from(
    new Map<number, Field>(
      availabilities.map((availability) => [availability.field.id, availability.field]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const getCellAvailabilities = (day: Date, fieldId: number) =>
    availabilities
      .filter((availability) => {
        const start = parseISO(availability.start_datetime);
        return availability.field.id === fieldId && isSameDay(start, day);
      })
      .sort(
        (a, b) =>
          parseISO(a.start_datetime).getTime() - parseISO(b.start_datetime).getTime(),
      );

  const loadData = async () => {
    setLoading(true);
    const avails = await availabilityService.getAvailabilities();
    setAvailabilities(avails);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBulkSuccess = () => {
    setShowBulkForm(false);
    loadData();
  };

  const handleOpenEditAvailability = (availability: Availability & { field: Field }) => {
    setEditingAvailability(availability);
    setEditStartTime(toLocalTimeInputValue(availability.start_datetime));
    setEditEndTime(toLocalTimeInputValue(availability.end_datetime));
  };

  const handleSaveAvailabilityEdit = async () => {
    if (!editingAvailability) return;

    if (!editStartTime || !editEndTime || editStartTime >= editEndTime) {
      showNotification(
        "update",
        "Horario inválido",
        "La hora de inicio debe ser anterior a la hora de fin.",
      );
      return;
    }

    setSavingAvailability(true);
    try {
      await availabilityService.updateAvailability(editingAvailability.id, {
        start_datetime: mergeOriginalDateWithTime(editingAvailability.start_datetime, editStartTime),
        end_datetime: mergeOriginalDateWithTime(editingAvailability.end_datetime, editEndTime),
      });
      setEditingAvailability(null);
      await loadData();
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Error al actualizar la disponibilidad";
      showNotification("error", "Error al guardar", message);
    } finally {
      setSavingAvailability(false);
    }
  };

  const handleDeleteAvailability = async (availabilityId: number) => {
    const isConfirmed = await confirm("¿Eliminar esta disponibilidad? Solo está permitido si no hay reservas en este horario.", "Eliminar", "danger");
    if (!isConfirmed) return;

    setDeletingAvailabilityId(availabilityId);
    try {
      await availabilityService.deleteAvailability(availabilityId);
      await loadData();
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Error al eliminar la disponibilidad";
      showNotification("error", "Error al eliminar", message);
    } finally {
      setDeletingAvailabilityId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Disponibilidad
        </h1>
        <p className="text-stone-500 mt-2">
          Administra los horarios de disponibilidad de las canchas.
        </p>
      </div>

      {showBulkForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/40 px-4 py-4 sm:py-8">
          <div className="min-h-full flex items-start sm:items-center justify-center">
            <div className="w-full max-w-3xl">
            <BulkAvailabilityForm 
              onClose={() => setShowBulkForm(false)} 
              onSuccess={handleBulkSuccess} 
            />
            </div>
          </div>
        </div>
      )}

      {editingAvailability && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/40 px-4 py-4 sm:py-8">
          <div className="min-h-full flex items-start sm:items-center justify-center">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-stone-200 overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900">
                Editar Disponibilidad - {editingAvailability.field.name}
              </h2>
            </div>

              <div className="p-6 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1">Hora de Inicio</label>
                  <input
                    type="time"
                    value={editStartTime}
                    onChange={(event) => setEditStartTime(event.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1">Hora de Fin</label>
                  <input
                    type="time"
                    value={editEndTime}
                    onChange={(event) => setEditEndTime(event.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="text-sm text-stone-500">
                El día está fijado a {format(parseISO(editingAvailability.start_datetime), "EEEE, MMMM d, yyyy", { locale: es })}.
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  onClick={() => setEditingAvailability(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveAvailabilityEdit}
                  disabled={savingAvailability}
                  className="px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  {savingAvailability ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {/* Availability Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                Disponibilidades
              </h2>
              <button 
                onClick={() => setShowBulkForm(true)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Añadir Horario
              </button>
            </div>

            <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-white">
              <button
                onClick={() => setWeekStart((prev) => subWeeks(prev, 1))}
                className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700 hover:bg-stone-50"
              >
                Semana Anterior
              </button>
              <div className="text-sm font-semibold text-stone-700">
                {format(weekDays[0], "MMM d, yyyy", { locale: es })} - {format(weekDays[6], "MMM d, yyyy", { locale: es })}
              </div>
              <button
                onClick={() => setWeekStart((prev) => addWeeks(prev, 1))}
                className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700 hover:bg-stone-50"
              >
                Semana Siguiente
              </button>
            </div>

            <div className="overflow-x-auto">
              {fields.length === 0 ? (
                <div className="p-8 text-center text-stone-500">No se encontraron canchas.</div>
              ) : (
                <table className="min-w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-3 bg-stone-50 border-b border-r border-stone-200 min-w-[160px] text-sm font-semibold text-stone-700">
                        Día
                      </th>
                      {fields.map((field) => (
                        <th
                          key={field.id}
                          className="text-left p-3 bg-stone-50 border-b border-r border-stone-200 min-w-[220px] text-sm font-semibold text-stone-700"
                        >
                          {field.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {weekDays.map((day) => (
                      <tr key={day.toISOString()}>
                        <td className="align-top p-3 border-b border-r border-stone-200 bg-stone-50/40">
                          <div className="font-semibold text-stone-900 text-sm">
                            {format(day, "EEE", { locale: es })}
                          </div>
                          <div className="text-xs text-stone-500">{format(day, "MMM d", { locale: es })}</div>
                        </td>

                        {fields.map((field) => {
                          const cellAvailabilities = getCellAvailabilities(day, field.id);
                          return (
                            <td
                              key={`${day.toISOString()}-${field.id}`}
                              className="align-top p-2 border-b border-r border-stone-200"
                            >
                              <div className="space-y-2 min-h-[88px]">
                                {cellAvailabilities.map((availability) => {
                                  const start = parseISO(availability.start_datetime);
                                  const end = parseISO(availability.end_datetime);

                                  return (
                                    <div
                                      key={availability.id}
                                      className="rounded-lg border border-emerald-200 bg-emerald-50 p-2"
                                    >
                                      <div className="text-xs font-mono text-emerald-800">
                                        {format(start, "HH:mm")} - {format(end, "HH:mm")}
                                      </div>
                                      <div className="mt-2 flex items-center gap-1">
                                        <button
                                          onClick={() => handleOpenEditAvailability(availability)}
                                          className="p-1.5 text-stone-500 hover:text-emerald-700 hover:bg-emerald-100 rounded-md transition-colors"
                                        >
                                          <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteAvailability(availability.id)}
                                          disabled={deletingAvailabilityId === availability.id}
                                          className="p-1.5 text-stone-500 hover:text-red-700 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {availabilities.length === 0 && (
                <div className="p-8 text-center text-stone-500 border-t border-stone-100">
                  No se encontraron disponibilidades.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
