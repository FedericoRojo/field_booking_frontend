import { useState, useEffect } from "react";
import { ScheduleData } from "../../../models/schedule";

export const useSlotSelection = (scheduleData: ScheduleData) => {
  const [selectedSlot, setSelectedSlot] = useState<ScheduleData['timeSlots'][number] | null>(null);

  useEffect(() => {
    if (selectedSlot) {
      const updatedSlot = scheduleData.timeSlots.find(ts => ts.id === selectedSlot.id);
      setSelectedSlot(updatedSlot || null);
    }
  }, [scheduleData]);

  return { selectedSlot, setSelectedSlot };
};
