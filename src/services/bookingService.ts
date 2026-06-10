import {
  BookingIntervalOption,
  Field,
  FieldType,
  PricingRule,
  Reservation,
  ReservationStatusEnum,
  TimeSlotStatusEnum,
} from '../models';
import { fieldService } from './fieldService';
import { availabilityService } from './availabilityService';
import { authorizedFetch } from './authFetch';
import { getUtcDayRangeFromLocalDate } from '../utils/dateFunctions.ts';

type BookedInterval = {
  start_datetime: string;
  end_datetime: string;
};

export function mergeContiguousWindows(
  windows: Array<{ start: Date; end: Date }>,
): Array<{ start: Date; end: Date }> {
  if (windows.length < 2) {
    return windows;
  }

  const sorted = [...windows].sort(
    (left, right) => left.start.getTime() - right.start.getTime() || left.end.getTime() - right.end.getTime(),
  );

  const merged: Array<{ start: Date; end: Date }> = [
    { start: new Date(sorted[0].start), end: new Date(sorted[0].end) },
  ];

  for (let index = 1; index < sorted.length; index += 1) {
    const current = sorted[index];
    const last = merged[merged.length - 1];

    if (current.start.getTime() <= last.end.getTime()) {
      if (current.end.getTime() > last.end.getTime()) {
        last.end = new Date(current.end);
      }
      continue;
    }

    merged.push({ start: new Date(current.start), end: new Date(current.end) });
  }

  return merged;
}

export function subtractBlockedWindows(
  availableWindows: Array<{ start: Date; end: Date }>,
  blockedWindows: Array<{ start: Date; end: Date }>,
): Array<{ start: Date; end: Date }> {
  if (availableWindows.length === 0) {
    return [];
  }

  if (blockedWindows.length === 0) {
    return availableWindows;
  }

  const freeWindows: Array<{ start: Date; end: Date }> = [];

  for (const available of availableWindows) {
    let cursor = available.start.getTime();
    const availableEnd = available.end.getTime();

    for (const blocked of blockedWindows) {
      const blockedStart = blocked.start.getTime();
      const blockedEnd = blocked.end.getTime();

      if (blockedEnd <= cursor) {
        continue;
      }

      if (blockedStart >= availableEnd) {
        break;
      }

      const overlapStart = Math.max(blockedStart, cursor);
      const overlapEnd = Math.min(blockedEnd, availableEnd);

      if (overlapEnd <= overlapStart) {
        continue;
      }

      if (overlapStart > cursor) {
        freeWindows.push({
          start: new Date(cursor),
          end: new Date(overlapStart),
        });
      }

      cursor = Math.max(cursor, overlapEnd);
      if (cursor >= availableEnd) {
        break;
      }
    }

    if (cursor < availableEnd) {
      freeWindows.push({
        start: new Date(cursor),
        end: new Date(availableEnd),
      });
    }
  }

  return freeWindows;
}

export function intervalsOverlap(
  left: { start: Date; end: Date },
  right: { start: Date; end: Date },
): boolean {
  return !(left.end <= right.start || left.start >= right.end);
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

  async getBookableIntervals(
    fieldId: number,
    fieldTypeId: number,
    date: Date,
    durationMinutes: number,
    basePrice: number,
  ): Promise<BookingIntervalOption[]> {
    const { startUtc, endUtc } = getUtcDayRangeFromLocalDate(date);

    const [availabilities, booked, pricingRules] = await Promise.all([
      availabilityService.getAvailabilities(),
      authorizedFetch(
        `/reservation/booked-intervals?${new URLSearchParams({
          fieldId: String(fieldId),
          startUtc,
          endUtc,
        }).toString()}`,
        { method: 'GET' },
      ) as Promise<BookedInterval[]>,
      authorizedFetch('/pricing-rule', { method: 'GET' }) as Promise<PricingRule[]>,
    ]);

    const dayStart = new Date(startUtc);
    const dayEnd = new Date(endUtc);
    const durationMs = Math.max(15, durationMinutes) * 60 * 1000;

    const dayWindows = mergeContiguousWindows(
      availabilities
        .filter((availability) => availability.field_id === fieldId)
        .map((availability) => ({
          start: new Date(availability.start_datetime),
          end: new Date(availability.end_datetime),
        }))
        .map((window) => ({
          start: new Date(Math.max(window.start.getTime(), dayStart.getTime())),
          end: new Date(Math.min(window.end.getTime(), dayEnd.getTime())),
        }))
        .filter((window) => window.end.getTime() > window.start.getTime()),
    );

    const bookedWindows = mergeContiguousWindows(
      booked
        .map((item) => ({
          start: new Date(item.start_datetime),
          end: new Date(item.end_datetime),
        }))
        .map((window) => ({
          start: new Date(Math.max(window.start.getTime(), dayStart.getTime())),
          end: new Date(Math.min(window.end.getTime(), dayEnd.getTime())),
        }))
        .filter((window) => window.end.getTime() > window.start.getTime()),
    );

    const freeWindows = subtractBlockedWindows(dayWindows, bookedWindows);

    const options: BookingIntervalOption[] = [];

    for (const window of freeWindows) {
      for (
        let cursor = window.start.getTime();
        cursor + durationMs <= window.end.getTime();
        cursor += durationMs
      ) {
        const start = new Date(cursor);
        const end = new Date(cursor + durationMs);

        const overlapsBookedReservation = bookedWindows.some((bookedWindow) =>
          intervalsOverlap({ start, end }, bookedWindow),
        );
        if (overlapsBookedReservation) {
          continue;
        }

        const isoDay = (() => {
          const day = start.getUTCDay();
          return day === 0 ? 7 : day;
        })();

        const hhmmss = `${String(start.getUTCHours()).padStart(2, '0')}:${String(start.getUTCMinutes()).padStart(2, '0')}:${String(start.getUTCSeconds()).padStart(2, '0')}`;

        const applicableRule = pricingRules.find(
          (rule) =>
            rule.field_type_id === fieldTypeId &&
            rule.day_of_week === isoDay &&
            hhmmss >= rule.start_time &&
            hhmmss < rule.end_time,
        );

        const discountPercentage = applicableRule?.discount_percentage ?? 0;
        const finalPrice = Math.max(0, Math.round((basePrice * (100 - discountPercentage)) / 100));

        options.push({
          start_datetime: start.toISOString(),
          end_datetime: end.toISOString(),
          status: TimeSlotStatusEnum.OPEN,
          price: finalPrice,
        });
      }
    }

    return options;
  },

  async createReservation(input: {
    field_id: number;
    start_datetime: string;
    end_datetime: string;
  }): Promise<Reservation & { preferenceUrl?: string }> {
    const created = await authorizedFetch('/reservation', {
      method: 'POST',
      body: JSON.stringify({
        field_id: input.field_id,
        start_datetime: input.start_datetime,
        end_datetime: input.end_datetime
      }),
    });

    return created as Reservation & { preferenceUrl?: string };
  },
};
