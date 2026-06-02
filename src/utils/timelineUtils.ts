import { parseISO } from "date-fns";
import { BookingIntervalOption, Field } from "../models";

export type SlotWithBounds = BookingIntervalOption & {
  fieldId: number;
  startMs: number;
  endMs: number;
};

export function computeFieldSlotsWithBounds(
  slotsByField: Record<number, BookingIntervalOption[]>
): SlotWithBounds[] {
  return Object.entries(slotsByField)
    .flatMap(([fieldId, slots]) =>
      slots.map((slot) => ({
        ...slot,
        fieldId: Number(fieldId),
        startMs: parseISO(slot.start_datetime).getTime(),
        endMs: parseISO(slot.end_datetime).getTime(),
      })),
    )
    .filter((slot) => !Number.isNaN(slot.startMs) && !Number.isNaN(slot.endMs) && slot.endMs > slot.startMs)
    .sort((left, right) => left.startMs - right.startMs || left.endMs - right.endMs);
}

export function computeTimelineBounds(fieldSlotsWithBounds: SlotWithBounds[]) {
  const minStartMs = fieldSlotsWithBounds.length > 0 ? fieldSlotsWithBounds[0].startMs : null;
  const maxEndMs = fieldSlotsWithBounds.length > 0 ? fieldSlotsWithBounds[fieldSlotsWithBounds.length - 1].endMs : null;
  return { minStartMs, maxEndMs };
}

export function computeStepMs(fieldSlotsWithBounds: SlotWithBounds[]): number {
  const boundaryPointsMs = Array.from(
    new Set(fieldSlotsWithBounds.flatMap((slot) => [slot.startMs, slot.endMs])),
  ).sort((left, right) => left - right);

  const boundaryDiffsMs: number[] = [];
  for (let index = 1; index < boundaryPointsMs.length; index += 1) {
    const diff = boundaryPointsMs[index] - boundaryPointsMs[index - 1];
    if (diff > 0) {
      boundaryDiffsMs.push(diff);
    }
  }

  const defaultStepMs = 30 * 60 * 1000;
  return boundaryDiffsMs.length > 0 ? Math.min(...boundaryDiffsMs) : defaultStepMs;
}

export function computeTimelineMs(minStartMs: number | null, maxEndMs: number | null, stepMs: number): number[] {
  const timelineMs: number[] = [];
  if (minStartMs !== null && maxEndMs !== null) {
    for (let cursor = minStartMs; cursor < maxEndMs; cursor += stepMs) {
      timelineMs.push(cursor);
    }
  }
  return timelineMs;
}

export function buildSlotLookupMap(
  fieldSlotsWithBounds: SlotWithBounds[],
  availableFields: Field[]
): Map<number, Map<number, SlotWithBounds>> {
  const slotsByFieldAndStart = new Map<number, Map<number, SlotWithBounds>>();
  for (const field of availableFields) {
    slotsByFieldAndStart.set(field.id, new Map());
  }
  for (const slot of fieldSlotsWithBounds) {
    const byStart = slotsByFieldAndStart.get(slot.fieldId);
    if (byStart) {
      byStart.set(slot.startMs, slot);
    }
  }
  return slotsByFieldAndStart;
}

export function buildOccupiedRowsMap(availableFields: Field[]): Map<number, Set<number>> {
  const occupiedRowsByField = new Map<number, Set<number>>();
  for (const field of availableFields) {
    occupiedRowsByField.set(field.id, new Set());
  }
  return occupiedRowsByField;
}
