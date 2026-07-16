import { parseISO } from "date-fns";
import { XCircle, CheckCircle2 } from "lucide-react";
import { ReservationStatusEnum } from "../../../models";
import { ScheduleData } from "../../../models/schedule";
import { SlotInfoHeader } from "./SlotInfoHeader";
import { ReservationInfoCard } from "./ReservationInfoCard";

interface SlotDetailModalProps {
  slot: ScheduleData['timeSlots'][number];
  fields: ScheduleData['fields'];
  onClose: () => void;
  onStatusChange: (id: number, status: ReservationStatusEnum) => void;
  onPaymentUpdated?: () => void;
}

export const SlotDetailModal = ({ slot, fields, onClose, onStatusChange, onPaymentUpdated }: SlotDetailModalProps) => {
  const isSlotStarted = new Date() >= parseISO(slot.start_datetime);
  const fieldName = fields.find(f => f.id === slot.fieldId)?.name;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50 shrink-0">
          <h3 className="text-xl font-bold text-stone-900">Detalles del Turno</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors">
            <XCircle className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          <SlotInfoHeader slot={slot} fieldName={fieldName} />

          {slot.reservation ? (
            <ReservationInfoCard
              reservation={slot.reservation}
              isSlotStarted={isSlotStarted}
              onStatusChange={onStatusChange}
              onPaymentUpdated={onPaymentUpdated}
            />
          ) : (
            <div className="bg-emerald-50 text-emerald-700 p-5 rounded-xl border border-emerald-100 font-medium text-center flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 opacity-50" />
              Este turno está actualmente disponible.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
