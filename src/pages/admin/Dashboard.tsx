import { useState, useEffect } from "react";
import {
  ReservationStatusEnum,
} from "../../models";
import { ScheduleData } from "../../models/schedule";
import { format, parseISO } from "date-fns";
import { reservationService } from "../../services/reservationService";
import PaymentDetails from "../../components/admin/PaymentDetails";
import {
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  MapPin,
} from "lucide-react";

export default function AdminDashboard() {
  const [scheduleData, setScheduleData] = useState<ScheduleData>({ fields: [], timeSlots: [] });
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<ScheduleData['timeSlots'][number] | null>(null);

  const loadSchedule = async () => {
    setLoading(true);
    const data = await reservationService.getAdminSchedule(selectedDate);
    console.log(data);
    setScheduleData(data);
    
    // Update selected slot if it was open
    if (selectedSlot) {
      const updatedSlot = data.timeSlots.find(ts => ts.id === selectedSlot.id);
      setSelectedSlot(updatedSlot || null);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    loadSchedule();
  }, [selectedDate]);

  const handleStatusChange = async (
    id: number,
    status: ReservationStatusEnum,
  ) => {
    if (confirm(`Are you sure you want to change status to ${status}?`)) {
      await reservationService.updateReservationStatus(id, status);
      await loadSchedule();
    }
  };

  const getStatusBadge = (status: ReservationStatusEnum) => {
    switch (status) {
      case ReservationStatusEnum.CONFIRMED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Confirmed
          </span>
        );
      case ReservationStatusEnum.PENDING:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case ReservationStatusEnum.CANCELLED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      case ReservationStatusEnum.NO_SHOW:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
            <AlertCircle className="w-3 h-3" /> No Show
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
            {status}
          </span>
        );
    }
  };

  const slotWithBounds = scheduleData.timeSlots
    .map((slot) => {
      const startMs = parseISO(slot.start_datetime).getTime();
      const endMs = parseISO(slot.end_datetime).getTime();
      return { ...slot, startMs, endMs };
    })
    .filter((slot) => !Number.isNaN(slot.startMs) && !Number.isNaN(slot.endMs) && slot.endMs > slot.startMs)
    .sort((a, b) => a.startMs - b.startMs);

  const slotDurationsMinutes = slotWithBounds.map((slot) =>
    Math.round((slot.endMs - slot.startMs) / 60000),
  );

  const hasBookedSlots = slotWithBounds.some((slot) => Boolean(slot.reservation));

  const gcd = (a: number, b: number): number => {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const temp = y;
      y = x % y;
      x = temp;
    }
    return x || 1;
  };

  const computedBaseIntervalMinutes =
    slotDurationsMinutes.length > 0
      ? slotDurationsMinutes.reduce((acc, duration) => gcd(acc, duration))
      : 60;

  const baseIntervalMinutes = hasBookedSlots
    ? computedBaseIntervalMinutes
    : 60;

  const minStartMs = slotWithBounds.length > 0 ? Math.min(...slotWithBounds.map((slot) => slot.startMs)) : null;
  const maxEndMs = slotWithBounds.length > 0 ? Math.max(...slotWithBounds.map((slot) => slot.endMs)) : null;

  const timelineMs: number[] = [];
  if (minStartMs !== null && maxEndMs !== null) {
    const stepMs = baseIntervalMinutes * 60 * 1000;
    for (let cursor = minStartMs; cursor < maxEndMs; cursor += stepMs) {
      timelineMs.push(cursor);
    }
  }

  const slotsByFieldAndStart = new Map<number, Map<number, (typeof slotWithBounds)[number]>>();
  for (const field of scheduleData.fields) {
    slotsByFieldAndStart.set(field.id, new Map());
  }
  for (const slot of slotWithBounds) {
    const byStart = slotsByFieldAndStart.get(slot.fieldId);
    if (byStart) {
      byStart.set(slot.startMs, slot);
    }
  }

  const occupiedRowsByField = new Map<number, Set<number>>();
  for (const field of scheduleData.fields) {
    occupiedRowsByField.set(field.id, new Set());
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Schedule Dashboard
          </h1>
          <p className="text-stone-500 mt-2">
            Manage all reservations and field statuses.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-stone-200 shadow-sm">
          <button
            onClick={() =>
              setSelectedDate(
                new Date(selectedDate.setDate(selectedDate.getDate() - 1)),
              )
            }
            className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-colors"
          >
            &larr;
          </button>
          <div className="flex items-center gap-2 px-4 font-semibold text-stone-900">
            <CalendarIcon className="w-5 h-5 text-emerald-600" />
            {format(selectedDate, "MMM d, yyyy")}
          </div>
          <button
            onClick={() =>
              setSelectedDate(
                new Date(selectedDate.setDate(selectedDate.getDate() + 1)),
              )
            }
            className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-colors"
          >
            &rarr;
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden overflow-x-auto">
          {scheduleData.fields.length === 0 ? (
            <div className="p-12 text-center text-stone-500">
              No fields available.
            </div>
          ) : timelineMs.length === 0 ? (
            <div className="p-12 text-center text-stone-500">
              No schedule available for this date.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200">
                  <th className="p-4 font-semibold text-stone-500 text-sm w-24 sticky left-0 bg-stone-50 z-10 border-r border-stone-200">
                    Time
                  </th>
                  {scheduleData.fields.map(field => (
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
                    {scheduleData.fields.map(field => {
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
                            <div 
                              onClick={() => {
                                if (slot.reservation) {
                                  setSelectedSlot(slot);
                                }
                              }}
                              style={{ minHeight: slotCardMinHeight }}
                              className={`w-full p-3 rounded-xl transition-all border flex flex-col justify-between ${
                                slot.reservation 
                                  ? slot.reservation.status === ReservationStatusEnum.CONFIRMED
                                    ? 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 cursor-pointer'
                                    : slot.reservation.status === ReservationStatusEnum.PENDING
                                    ? 'bg-amber-50 border-amber-200 hover:bg-amber-100 cursor-pointer'
                                    : slot.reservation.status === ReservationStatusEnum.CANCELLED
                                    ? 'bg-red-50 border-red-200 hover:bg-red-100 opacity-75 cursor-pointer'
                                    : 'bg-stone-50 border-stone-200 hover:bg-stone-100 cursor-pointer'
                                  : 'bg-white border-stone-200'
                              }`}
                            >
                              <div className="text-xs font-semibold text-stone-500 mb-1.5 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {format(parseISO(slot.start_datetime), 'HH:mm')} - {format(parseISO(slot.end_datetime), 'HH:mm')}
                              </div>
                              {slot.reservation ? (
                                <div>
                                  <div className="font-bold text-stone-900 truncate">{slot.reservation.user.name}</div>
                                  <div className="mt-2">{getStatusBadge(slot.reservation.status)}</div>
                                </div>
                              ) : (
                                <div className="font-medium text-emerald-600 text-sm">Available</div>
                              )}
                            </div>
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
          )}
        </div>
      )}

      {/* Slot Details Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
              <h3 className="text-xl font-bold text-stone-900">Slot Details</h3>
              <button onClick={() => setSelectedSlot(null)} className="text-stone-400 hover:text-stone-600 transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6 space-y-3">
                <div className="flex items-center gap-3 text-stone-600">
                  <CalendarIcon className="w-5 h-5 text-stone-400" />
                  <span className="font-medium">{format(parseISO(selectedSlot.start_datetime), 'EEEE, MMMM d, yyyy')}</span>
                </div>
                <div className="flex items-center gap-3 text-stone-600">
                  <Clock className="w-5 h-5 text-stone-400" />
                  <span className="font-medium">{format(parseISO(selectedSlot.start_datetime), 'HH:mm')} - {format(parseISO(selectedSlot.end_datetime), 'HH:mm')}</span>
                </div>
                <div className="flex items-center gap-3 text-stone-600">
                  <MapPin className="w-5 h-5 text-stone-400" />
                  <span className="font-medium">{scheduleData.fields.find(f => f.id === selectedSlot.fieldId)?.name}</span>
                </div>
              </div>

              {selectedSlot.reservation ? (
                <div className="bg-white rounded-xl p-5 border border-stone-200 shadow-sm">
                  <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-4">Reservation Info</h4>
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                      {selectedSlot.reservation.user.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-stone-900 text-lg">{selectedSlot.reservation.user.name}</div>
                      <div className="text-sm text-stone-500">{selectedSlot.reservation.user.phone || selectedSlot.reservation.user.email}</div>
                    </div>
                  </div>
                  <div className="mb-5">
                    {getStatusBadge(selectedSlot.reservation.status)}
                  </div>

                  <PaymentDetails
                    reservationId={selectedSlot.reservation.id}
                    finalPrice={selectedSlot.reservation.final_price}
                  />
                  
                  <div className="flex flex-wrap gap-2 pt-5 border-t border-stone-100">
                    {selectedSlot.reservation.status !== ReservationStatusEnum.CONFIRMED && selectedSlot.reservation.status !== ReservationStatusEnum.CANCELLED && (
                      <button 
                        onClick={() => handleStatusChange(selectedSlot.reservation!.id, ReservationStatusEnum.CONFIRMED)}
                        className="flex-1 py-2.5 px-3 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
                      >
                        Confirm
                      </button>
                    )}
                    {selectedSlot.reservation.status !== ReservationStatusEnum.CANCELLED && (
                      <button 
                        onClick={() => handleStatusChange(selectedSlot.reservation!.id, ReservationStatusEnum.CANCELLED)}
                        className="flex-1 py-2.5 px-3 text-sm font-semibold bg-red-50 text-red-700 hover:bg-red-100 rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    {selectedSlot.reservation.status === ReservationStatusEnum.CONFIRMED && (
                      <button 
                        onClick={() => handleStatusChange(selectedSlot.reservation!.id, ReservationStatusEnum.NO_SHOW)}
                        className="flex-1 py-2.5 px-3 text-sm font-semibold bg-stone-100 text-stone-700 hover:bg-stone-200 rounded-xl transition-colors"
                      >
                        No Show
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 text-emerald-700 p-5 rounded-xl border border-emerald-100 font-medium text-center flex flex-col items-center gap-2">
                  <CheckCircle2 className="w-8 h-8 opacity-50" />
                  This slot is currently available.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
