import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, MapPin } from "lucide-react";
import { ScheduleData } from "../../../models/schedule";

interface SlotInfoHeaderProps {
  slot: ScheduleData['timeSlots'][number];
  fieldName: string | undefined;
}

export const SlotInfoHeader = ({ slot, fieldName }: SlotInfoHeaderProps) => (
  <div className="mb-6 space-y-3">
    <div className="flex items-center gap-3 text-stone-600">
      <CalendarIcon className="w-5 h-5 text-stone-400" />
      <span className="font-medium">{format(parseISO(slot.start_datetime), 'EEEE, MMMM d, yyyy', { locale: es })}</span>
    </div>
    <div className="flex items-center gap-3 text-stone-600">
      <Clock className="w-5 h-5 text-stone-400" />
      <span className="font-medium">{format(parseISO(slot.start_datetime), 'HH:mm')} - {format(parseISO(slot.end_datetime), 'HH:mm')}</span>
    </div>
    <div className="flex items-center gap-3 text-stone-600">
      <MapPin className="w-5 h-5 text-stone-400" />
      <span className="font-medium">{fieldName}</span>
    </div>
  </div>
);
