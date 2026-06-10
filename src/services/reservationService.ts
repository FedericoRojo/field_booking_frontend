import { Field, FieldType, Reservation, ReservationStatusEnum, User, PaymentSummary } from '../models';
import { AdminScheduleResponse } from '../models/schedule';
import { authorizedFetch } from './authFetch';
import { fieldService } from './fieldService';
import {
  convertLocalRecurringSelectionToUtc,
  getUtcDayRangeFromLocalDate,
  shiftIsoDate,
} from '../utils/dateFunctions.ts';

type FixedTurnResult = {
  user: Pick<User, 'id' | 'name' | 'email'>;
  createdCount: number;
  skippedCount: number;
  createdReservations: Reservation[];
  skipped: Array<{ date: string; reason: string }>;
};

export type ClientReservationResponse = Reservation & {
  field: Field;
  fieldType: FieldType;
  payment_summary: PaymentSummary;
};

export type PaginatedReservationsResponse = {
  data: ClientReservationResponse[];
  total: number;
  page: number;
  limit: number;
};

export const reservationService = {
  async getMyReservations(page = 1, limit = 5, status?: ReservationStatusEnum): Promise<PaginatedReservationsResponse> {
    const queryParams: Record<string, string> = { page: String(page), limit: String(limit) };
    if (status) {
      queryParams.status = status;
    }
    const query = new URLSearchParams(queryParams).toString();

    const [paginatedResult, fields] = await Promise.all([
      authorizedFetch(`/reservation?${query}`, { method: 'GET' }) as Promise<{
        data: Reservation[];
        total: number;
        page: number;
        limit: number;
      }>,
      fieldService.getFields(),
    ]);

    const fieldById = new Map(fields.map((field) => [field.id, field]));

    const enriched = paginatedResult.data
      .map((reservation) => {
        const field = fieldById.get(reservation.field_id);
        if (!field) return null;

        return {
          ...reservation,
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

    return {
      data: enriched,
      total: paginatedResult.total,
      page: paginatedResult.page,
      limit: paginatedResult.limit,
    };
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
    const utcSelection = convertLocalRecurringSelectionToUtc({
      days_of_week: input.days_of_week,
      start_time: input.start_time,
    });

    const payload = {
      ...input,
      days_of_week: utcSelection.days_of_week,
      start_time: utcSelection.start_time,
      valid_from: shiftIsoDate(input.valid_from, utcSelection.dayShift),
      valid_until: shiftIsoDate(input.valid_until, utcSelection.dayShift),
    };

    const result = await authorizedFetch('/reservation/admin/fixed-turns', {
      method: 'POST',
      body: JSON.stringify(payload),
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

  async retryPayment(reservationId: number): Promise<{ preferenceUrl: string }> {
    const data = await authorizedFetch(`/reservation/${reservationId}/retry-payment`, {
      method: 'POST',
    });
    return data as { preferenceUrl: string };
  },

  async createAdminReservation(data: {
    field_id: number;
    start_datetime: string;
    end_datetime: string;
    guest_name: string;
    guest_phone: string;
  }): Promise<Reservation> {
    const result = await authorizedFetch('/reservation/admin/reservation', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result as Reservation;
  },

  async createFixedAdminReservation(data: {
    field_id: number;
    start_datetime: string;
    end_datetime: string;
    guest_name: string;
    guest_phone: string;
    weeks: number;
  }): Promise<Reservation[]> {
    const result = await authorizedFetch('/reservation/admin/fixed', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result as Reservation[];
  },
};
