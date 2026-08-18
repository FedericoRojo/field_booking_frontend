import { addDays, isBefore, isSameDay, getDay } from 'date-fns';

export interface AvailabilityCreatePayload {
  field_id: number;
  start_datetime: string;
  end_datetime: string;
}

export interface BulkAvailabilityFormData {
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  selectedDays: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  selectedFieldIds: number[];
  validFrom: string; // "YYYY-MM-DD"
  validUntil: string; // "YYYY-MM-DD"
}

function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function localDateTimeToUtcIso(dateStr: string, timeStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  const localDate = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return localDate.toISOString();
}

/**
 * Takes form data and generates an array of Availability records (without ID).
 * Loops through the date range, matches the selected days of the week,
 * and creates a record for each selected field.
 */
export function generateBulkAvailabilities(
  formData: BulkAvailabilityFormData
): AvailabilityCreatePayload[] {
  const availabilities: AvailabilityCreatePayload[] = [];
  
  const startDate = parseLocalDate(formData.validFrom);
  const endDate = parseLocalDate(formData.validUntil);
  
  let currentDate = startDate;
  
  while (isBefore(currentDate, endDate) || isSameDay(currentDate, endDate)) {
    const dayOfWeek = getDay(currentDate);
    
    if (formData.selectedDays.includes(dayOfWeek)) {
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const day = String(currentDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      const startDatetime = localDateTimeToUtcIso(dateStr, formData.startTime);

      // "00:00" means midnight = start of the next day
      let endDateStr = dateStr;
      if (formData.endTime === '00:00') {
        const nextDay = addDays(currentDate, 1);
        const ny = nextDay.getFullYear();
        const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
        const nd = String(nextDay.getDate()).padStart(2, '0');
        endDateStr = `${ny}-${nm}-${nd}`;
      }
      const endDatetime = localDateTimeToUtcIso(endDateStr, formData.endTime);
      
      for (const fieldId of formData.selectedFieldIds) {
        availabilities.push({
          field_id: fieldId,
          start_datetime: startDatetime,
          end_datetime: endDatetime,
        });
      }
    }
    
    currentDate = addDays(currentDate, 1);
  }
  
  return availabilities;
}
