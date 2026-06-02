import { format, parseISO } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin, XCircle, CheckCircle2 } from "lucide-react";
import { ReservationStatusEnum } from "../../../models";
import { ScheduleData } from "../../../models/schedule";
import PaymentDetails from "../../../components/admin/PaymentDetails";
import { getStatusBadge } from "../utils/statusUtils";

interface SlotDetailModalProps {
  slot: ScheduleData['timeSlots'][number];
  fields: ScheduleData['fields'];
  onClose: () => void;
  onStatusChange: (id: number, status: ReservationStatusEnum) => void;
  onPaymentUpdated?: () => void;
}

export const SlotDetailModal = ({ slot, fields, onClose, onStatusChange, onPaymentUpdated }: SlotDetailModalProps) => {
  const now = new Date();
  const slotStartTime = parseISO(slot.start_datetime);
  const isSlotStarted = now >= slotStartTime;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <h3 className="text-xl font-bold text-stone-900">Slot Details</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors">
            <XCircle className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6">
          <div className="mb-6 space-y-3">
            <div className="flex items-center gap-3 text-stone-600">
              <CalendarIcon className="w-5 h-5 text-stone-400" />
              <span className="font-medium">{format(parseISO(slot.start_datetime), 'EEEE, MMMM d, yyyy')}</span>
            </div>
            <div className="flex items-center gap-3 text-stone-600">
              <Clock className="w-5 h-5 text-stone-400" />
              <span className="font-medium">{format(parseISO(slot.start_datetime), 'HH:mm')} - {format(parseISO(slot.end_datetime), 'HH:mm')}</span>
            </div>
            <div className="flex items-center gap-3 text-stone-600">
              <MapPin className="w-5 h-5 text-stone-400" />
              <span className="font-medium">{fields.find(f => f.id === slot.fieldId)?.name}</span>
            </div>
          </div>

          {slot.reservation ? (
            <div className="bg-white rounded-xl p-5 border border-stone-200 shadow-sm">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-4">Reservation Info</h4>
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                  {slot.reservation.user.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-stone-900 text-lg">{slot.reservation.user.name}</div>
                  <div className="text-sm text-stone-500">{slot.reservation.user.phone || slot.reservation.user.email}</div>
                </div>
              </div>
              <div className="mb-5">
                {getStatusBadge(slot.reservation.status)}
              </div>

              <PaymentDetails
                reservationId={slot.reservation.id}
                finalPrice={slot.reservation.final_price}
                onPaymentUpdated={onPaymentUpdated}
              />
              
              <div className="flex flex-wrap gap-2 pt-5 border-t border-stone-100">
                {slot.reservation.status !== ReservationStatusEnum.CONFIRMED && slot.reservation.status !== ReservationStatusEnum.CANCELLED && (
                  <button 
                    onClick={() => onStatusChange(slot.reservation!.id, ReservationStatusEnum.CONFIRMED)}
                    className="flex-1 py-2.5 px-3 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
                  >
                    Confirm
                  </button>
                )}
                {slot.reservation.status !== ReservationStatusEnum.CANCELLED && !isSlotStarted && (
                  <button 
                    onClick={() => onStatusChange(slot.reservation!.id, ReservationStatusEnum.CANCELLED)}
                    className="flex-1 py-2.5 px-3 text-sm font-semibold bg-red-50 text-red-700 hover:bg-red-100 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                )}
                {slot.reservation.status !== ReservationStatusEnum.CANCELLED && isSlotStarted && (
                  <button 
                    onClick={() => onStatusChange(slot.reservation!.id, ReservationStatusEnum.NO_SHOW)}
                    className="flex-1 py-2.5 px-3 text-sm font-semibold bg-stone-500 text-white hover:bg-stone-600 rounded-xl transition-colors"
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
  );
};
