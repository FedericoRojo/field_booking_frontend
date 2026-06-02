import { parseISO } from "date-fns";
import { ScheduleData } from "../../../models/schedule";

export type SlotWithBounds = ScheduleData["timeSlots"][number] & {
  startMs: number;
  endMs: number;
};

export const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
};

export const buildScheduleGridData = (scheduleData: ScheduleData) => {
  const slotWithBounds: SlotWithBounds[] = scheduleData.timeSlots
    .map((slot) => {
      const startMs = parseISO(slot.start_datetime).getTime();
      const endMs = parseISO(slot.end_datetime).getTime();
      return { ...slot, startMs, endMs };
    })
    .filter(
      (slot) =>
        !Number.isNaN(slot.startMs) &&
        !Number.isNaN(slot.endMs) &&
        slot.endMs > slot.startMs
    )
    .sort((a, b) => a.startMs - b.startMs);

  const slotDurationsMinutes = slotWithBounds.map((slot) =>
    Math.round((slot.endMs - slot.startMs) / 60000)
  );

  const hasBookedSlots = slotWithBounds.some((slot) =>
    Boolean(slot.reservation)
  );

  const computedBaseIntervalMinutes =
    slotDurationsMinutes.length > 0
      ? slotDurationsMinutes.reduce((acc, duration) => gcd(acc, duration))
      : 60;

  const baseIntervalMinutes = hasBookedSlots ? computedBaseIntervalMinutes : 60;

  const minStartMs =
    slotWithBounds.length > 0
      ? Math.min(...slotWithBounds.map((slot) => slot.startMs))
      : null;
  const maxEndMs =
    slotWithBounds.length > 0
      ? Math.max(...slotWithBounds.map((slot) => slot.endMs))
      : null;

  const timelineMs: number[] = [];
  if (minStartMs !== null && maxEndMs !== null) {
    const stepMs = baseIntervalMinutes * 60 * 1000;
    for (let cursor = minStartMs; cursor < maxEndMs; cursor += stepMs) {
      timelineMs.push(cursor);
    }
  }

  const slotsByFieldAndStart = new Map<
    number,
    Map<number, SlotWithBounds>
  >();
  for (const field of scheduleData.fields) {
    slotsByFieldAndStart.set(field.id, new Map());
  }
  for (const slot of slotWithBounds) {
    const byStart = slotsByFieldAndStart.get(slot.fieldId);
    if (byStart) {
      byStart.set(slot.startMs, slot);
    }
  }

  const occupiedRowsByField = new Map<number, Set<number>>();
  for (const field of scheduleData.fields) {
    occupiedRowsByField.set(field.id, new Set());
  }

  return {
    slotWithBounds,
    baseIntervalMinutes,
    timelineMs,
    slotsByFieldAndStart,
    occupiedRowsByField,
  };
};
