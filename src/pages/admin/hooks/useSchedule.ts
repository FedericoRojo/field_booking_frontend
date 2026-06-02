import { useState, useEffect, useCallback } from "react";
import { ScheduleData } from "../../../models/schedule";
import { reservationService } from "../../../services/reservationService";

export const useSchedule = (selectedDate: Date) => {
  const [scheduleData, setScheduleData] = useState<ScheduleData>({ fields: [], timeSlots: [] });
  const [loading, setLoading] = useState(true);

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reservationService.getAdminSchedule(selectedDate);
      setScheduleData(data);
    } catch (error) {
      console.error("Failed to load schedule", error);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  return { scheduleData, loading, reload: loadSchedule };
};
