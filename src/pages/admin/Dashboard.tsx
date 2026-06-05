import { useState } from "react";
import { useSchedule } from "./hooks/useSchedule";
import { useSlotSelection } from "./hooks/useSlotSelection";
import { useReservationActions } from "./hooks/useReservationActions";
import { buildScheduleGridData } from "./utils/scheduleUtils";
import { DateNavigator } from "./components/DateNavigator";
import { ScheduleGrid } from "./components/ScheduleGrid";
import { SlotDetailModal } from "./components/SlotDetailModal";

export default function AdminDashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { scheduleData, loading, reload } = useSchedule(selectedDate);
  const { selectedSlot, setSelectedSlot } = useSlotSelection(scheduleData);
  const { handleStatusChange } = useReservationActions(reload);

  const gridData = buildScheduleGridData(scheduleData);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Panel de Horarios
          </h1>
          <p className="text-stone-500 mt-2">
            Administra todas las reservas y estados de canchas.
          </p>
        </div>

        <DateNavigator
          date={selectedDate}
          onPrev={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() - 1)))}
          onNext={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() + 1)))}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden overflow-x-auto">
          <ScheduleGrid
            fields={scheduleData.fields}
            timelineMs={gridData.timelineMs}
            slotsByFieldAndStart={gridData.slotsByFieldAndStart}
            occupiedRowsByField={gridData.occupiedRowsByField}
            baseIntervalMinutes={gridData.baseIntervalMinutes}
            onSlotClick={(slot) => setSelectedSlot(slot)}
          />
        </div>
      )}

      {selectedSlot && (
        <SlotDetailModal
          slot={selectedSlot}
          fields={scheduleData.fields}
          onClose={() => setSelectedSlot(null)}
          onStatusChange={handleStatusChange}
          onPaymentUpdated={reload}
        />
      )}
    </div>
  );
}
