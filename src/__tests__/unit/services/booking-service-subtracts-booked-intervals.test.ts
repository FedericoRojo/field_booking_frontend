import { subtractBlockedWindows, mergeContiguousWindows, intervalsOverlap } from '../../../services/bookingService';

describe('Booking Service Pure Functions', () => {
  describe('mergeContiguousWindows', () => {
    it('merges contiguous and overlapping windows', () => {
      const windows = [
        { start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T11:00:00Z') },
        { start: new Date('2026-06-10T11:00:00Z'), end: new Date('2026-06-10T12:00:00Z') }, // Contiguous
        { start: new Date('2026-06-10T11:30:00Z'), end: new Date('2026-06-10T13:00:00Z') }, // Overlapping
        { start: new Date('2026-06-10T15:00:00Z'), end: new Date('2026-06-10T16:00:00Z') }, // Separate
      ];

      const merged = mergeContiguousWindows(windows);

      expect(merged).toHaveLength(2);
      expect(merged[0].start.toISOString()).toBe('2026-06-10T10:00:00.000Z');
      expect(merged[0].end.toISOString()).toBe('2026-06-10T13:00:00.000Z');
      expect(merged[1].start.toISOString()).toBe('2026-06-10T15:00:00.000Z');
      expect(merged[1].end.toISOString()).toBe('2026-06-10T16:00:00.000Z');
    });

    it('returns empty array if input is empty', () => {
      expect(mergeContiguousWindows([])).toEqual([]);
    });

    it('returns the same window if only one is provided', () => {
      const windows = [{ start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T11:00:00Z') }];
      const merged = mergeContiguousWindows(windows);
      expect(merged).toHaveLength(1);
      expect(merged[0]).toEqual(windows[0]);
    });
  });

  describe('subtractBlockedWindows', () => {
    it('subtracts blocked windows from available windows (middle split)', () => {
      const available = [{ start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T18:00:00Z') }];
      const blocked = [{ start: new Date('2026-06-10T13:00:00Z'), end: new Date('2026-06-10T14:00:00Z') }];

      const free = subtractBlockedWindows(available, blocked);

      expect(free).toHaveLength(2);
      expect(free[0].start.toISOString()).toBe('2026-06-10T10:00:00.000Z');
      expect(free[0].end.toISOString()).toBe('2026-06-10T13:00:00.000Z');
      expect(free[1].start.toISOString()).toBe('2026-06-10T14:00:00.000Z');
      expect(free[1].end.toISOString()).toBe('2026-06-10T18:00:00.000Z');
    });

    it('handles blocked window at the beginning', () => {
      const available = [{ start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T18:00:00Z') }];
      const blocked = [{ start: new Date('2026-06-10T09:00:00Z'), end: new Date('2026-06-10T12:00:00Z') }];

      const free = subtractBlockedWindows(available, blocked);

      expect(free).toHaveLength(1);
      expect(free[0].start.toISOString()).toBe('2026-06-10T12:00:00.000Z');
      expect(free[0].end.toISOString()).toBe('2026-06-10T18:00:00.000Z');
    });

    it('handles blocked window at the end', () => {
      const available = [{ start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T18:00:00Z') }];
      const blocked = [{ start: new Date('2026-06-10T17:00:00Z'), end: new Date('2026-06-10T19:00:00Z') }];

      const free = subtractBlockedWindows(available, blocked);

      expect(free).toHaveLength(1);
      expect(free[0].start.toISOString()).toBe('2026-06-10T10:00:00.000Z');
      expect(free[0].end.toISOString()).toBe('2026-06-10T17:00:00.000Z');
    });

    it('returns empty if blocked fully covers available', () => {
      const available = [{ start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T12:00:00Z') }];
      const blocked = [{ start: new Date('2026-06-10T09:00:00Z'), end: new Date('2026-06-10T13:00:00Z') }];

      const free = subtractBlockedWindows(available, blocked);

      expect(free).toHaveLength(0);
    });

    it('ignores blocked windows outside available windows', () => {
      const available = [{ start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T12:00:00Z') }];
      const blocked = [{ start: new Date('2026-06-10T14:00:00Z'), end: new Date('2026-06-10T16:00:00Z') }];

      const free = subtractBlockedWindows(available, blocked);

      expect(free).toHaveLength(1);
      expect(free[0].start.toISOString()).toBe('2026-06-10T10:00:00.000Z');
      expect(free[0].end.toISOString()).toBe('2026-06-10T12:00:00.000Z');
    });
  });

  describe('intervalsOverlap', () => {
    it('returns true if intervals overlap', () => {
      const left = { start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T12:00:00Z') };
      const right = { start: new Date('2026-06-10T11:00:00Z'), end: new Date('2026-06-10T13:00:00Z') };

      expect(intervalsOverlap(left, right)).toBe(true);
    });

    it('returns false if intervals are contiguous (touching)', () => {
      const left = { start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T12:00:00Z') };
      const right = { start: new Date('2026-06-10T12:00:00Z'), end: new Date('2026-06-10T14:00:00Z') };

      expect(intervalsOverlap(left, right)).toBe(false);
    });

    it('returns false if intervals are completely separate', () => {
      const left = { start: new Date('2026-06-10T10:00:00Z'), end: new Date('2026-06-10T11:00:00Z') };
      const right = { start: new Date('2026-06-10T12:00:00Z'), end: new Date('2026-06-10T14:00:00Z') };

      expect(intervalsOverlap(left, right)).toBe(false);
    });
  });
});
