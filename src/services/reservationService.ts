import { Availability, Field, FieldType, Reservation, ReservationStatusEnum, TimeSlot, User } from '../models';
import { fieldService } from './fieldService';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type DashboardUser = Pick<User, 'id' | 'name' | 'phone' | 'email'>;

type AdminScheduleResponse = {
  fields: Field[];
  timeSlots: (TimeSlot & { fieldId: number; reservation?: Reservation & { user: DashboardUser } })[];
};

type FixedTurnResult = {
  user: Pick<User, 'id' | 'name' | 'email'>;
  createdCount: number;
  skippedCount: number;
  createdReservations: Reservation[];
  skipped: Array<{ date: string; reason: string }>;
};

export type ClientReservationResponse = Reservation & {
  timeSlot: TimeSlot;
  field: Field;
  fieldType: FieldType;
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

export const reservationService = {
  async getUserReservations(): Promise<ClientReservationResponse[]> {
    const [reservations, availabilities, fields] = await Promise.all([
      authorizedFetch('/reservation', { method: 'GET' }) as Promise<Reservation[]>,
      authorizedFetch('/availability', { method: 'GET' }) as Promise<Availability[]>,
      fieldService.getFields(),
    ]);

    const timeSlotIds = Array.from(new Set(reservations.map((reservation) => reservation.timeslot_id)));
    const timeSlots = await Promise.all(
      timeSlotIds.map((id) => authorizedFetch(`/timeslot/${id}`, { method: 'GET' }) as Promise<TimeSlot>),
    );

    const timeSlotById = new Map(timeSlots.map((timeSlot) => [timeSlot.id, timeSlot]));
    const availabilityById = new Map(availabilities.map((availability) => [availability.id, availability]));
    const fieldById = new Map(fields.map((field) => [field.id, field]));

    return reservations
      .map((reservation) => {
        const timeSlot = timeSlotById.get(reservation.timeslot_id);
        if (!timeSlot) return null;

        const availability = availabilityById.get(timeSlot.availability_id);
        if (!availability) return null;

        const field = fieldById.get(availability.field_id);
        if (!field) return null;

        return {
          ...reservation,
          timeSlot,
          field: {
            id: field.id,
            name: field.name,
            field_type_id: field.field_type_id,
          },
          fieldType: field.fieldType,
        };
      })
      .filter(
        (reservation): reservation is ClientReservationResponse => reservation !== null,
      );
  },

  async getMyReservations(): Promise<ClientReservationResponse[]> {
    return this.getUserReservations();
  },

  async getAdminSchedule(date: Date): Promise<AdminScheduleResponse> {
    const { startUtc, endUtc } = getUtcDayRangeFromLocalDate(date);

    const query = new URLSearchParams({ startUtc, endUtc }).toString();
    const data = await authorizedFetch(`/reservation/admin/schedule?${query}`, {
      method: 'GET',
    });

    return data as AdminScheduleResponse;
  },

  async findUserByEmail(email: string): Promise<Pick<User, 'id' | 'name' | 'email' | 'phone' | 'role_id'>> {
    const query = new URLSearchParams({ email: email.trim().toLowerCase() }).toString();
    const data = await authorizedFetch(`/reservation/admin/user-by-email?${query}`, {
      method: 'GET',
    });

    return data as Pick<User, 'id' | 'name' | 'email' | 'phone' | 'role_id'>;
  },

  async createFixedTurns(input: {
    email: string;
    field_id: number;
    days_of_week: number[];
    start_time: string;
    valid_from: string;
    valid_until: string;
  }): Promise<FixedTurnResult> {
    const result = await authorizedFetch('/reservation/admin/fixed-turns', {
      method: 'POST',
      body: JSON.stringify(input),
    });

    return result as FixedTurnResult;
  },

  async updateReservationStatus(
    reservationId: number,
    status: ReservationStatusEnum,
  ): Promise<Reservation> {
    const updated = await authorizedFetch(`/reservation/${reservationId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });

    return updated as Reservation;
  },

  async cancelReservation(reservationId: number): Promise<Reservation> {
    return this.updateReservationStatus(reservationId, ReservationStatusEnum.CANCELLED);
  },

  async cancelMyReservation(reservationId: number): Promise<Reservation> {
    return this.cancelReservation(reservationId);
  },
};
