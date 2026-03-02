import {
  Field,
  FieldType,
  Reservation,
  ReservationStatusEnum,
  TimeSlot,
  TimeSlotStatusEnum,
} from '../models';
import { fieldService } from './fieldService';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type TimeSlotResponse = TimeSlot & {
  status: TimeSlotStatusEnum;
  price: number;
};

function getAuthToken(): string {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    throw new Error('Missing auth token. Please log in again.');
  }
  return token.replace(/^Bearer\s+/i, '');
}

async function authorizedFetch(path: string, init: RequestInit = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || payload?.message || 'Request failed';
    throw new Error(message);
  }

  return payload;
}

function getUtcDayRangeFromLocalDate(date: Date): { startUtc: string; endUtc: string } {
  const startLocal = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  const endLocal = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 0, 0, 0, 0);

  return {
    startUtc: startLocal.toISOString(),
    endUtc: endLocal.toISOString(),
  };
}

export const bookingService = {
  async getFieldTypes(): Promise<FieldType[]> {
    return fieldService.getFieldTypes();
  },

  async getFieldsByType(fieldTypeId: number): Promise<Field[]> {
    const fields = await fieldService.getFields();
    return fields
      .filter((field) => field.field_type_id === fieldTypeId)
      .map(({ fieldType, ...field }) => field);
  },

  async getTimeSlots(
    fieldId: number,
    date: Date,
  ): Promise<TimeSlotResponse[]> {
    const { startUtc, endUtc } = getUtcDayRangeFromLocalDate(date);
    const query = new URLSearchParams({
      fieldId: String(fieldId),
      startUtc,
      endUtc,
    }).toString();

    const rows = (await authorizedFetch(`/timeslot/query?${query}`, {
      method: 'GET',
    })) as Array<{
      id: number;
      availability_id: number;
      start_datetime: string;
      end_datetime: string;
      status: string;
      price: number;
    }>;

    return rows.map((slot) => ({
      id: slot.id,
      availability_id: slot.availability_id,
      start_datetime: slot.start_datetime,
      end_datetime: slot.end_datetime,
      status:
        slot.status === 'BOOKED'
          ? TimeSlotStatusEnum.BOOKED
          : slot.status === 'BLOCKED'
            ? TimeSlotStatusEnum.BLOCKED
            : TimeSlotStatusEnum.OPEN,
      price: Number(slot.price),
    }));
  },

  async createReservation(timeslotId: number): Promise<Reservation> {
    const created = await authorizedFetch('/reservation', {
      method: 'POST',
      body: JSON.stringify({
        timeslot_id: timeslotId,
        status: ReservationStatusEnum.CONFIRMED,
      }),
    });

    return created as Reservation;
  },
};
