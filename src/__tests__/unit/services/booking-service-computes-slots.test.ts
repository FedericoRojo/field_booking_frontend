import { vi, describe, it, expect, beforeEach } from 'vitest';
import { bookingService } from '../../../services/bookingService';
import { authorizedFetch } from '../../../services/authFetch';
import { availabilityService } from '../../../services/availabilityService';
import { fieldService } from '../../../services/fieldService';

// Mock dependencies
vi.mock('../../../services/authFetch', () => ({
  authorizedFetch: vi.fn(),
}));

vi.mock('../../../services/availabilityService', () => ({
  availabilityService: {
    getAvailabilities: vi.fn(),
  },
}));

vi.mock('../../../services/fieldService', () => ({
  fieldService: {
    getFields: vi.fn(),
    getFieldTypes: vi.fn(),
  },
}));

describe('bookingService.getBookableIntervals', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('computes open 60-minute slots from a single availability window', async () => {
    const testDate = new Date(2026, 5, 10);

    // 1. Mock availabilities (10:00 to 13:00 UTC)
    vi.mocked(availabilityService.getAvailabilities).mockResolvedValue([
      {
        id: 1,
        field_id: 1,
        start_datetime: '2026-06-10T10:00:00Z',
        end_datetime: '2026-06-10T13:00:00Z',
      } as any,
    ]);

    // 2. Mock booked intervals (none)
    // 3. Mock pricing rules (none)
    vi.mocked(authorizedFetch).mockImplementation(async (url) => {
      if (typeof url === 'string' && url.includes('/booked-intervals')) return [];
      if (typeof url === 'string' && url.includes('/pricing-rule')) return [];
      return [];
    });

    const slots = await bookingService.getBookableIntervals(
      1, // fieldId
      1, // fieldTypeId
      testDate,
      60, // durationMinutes
      1000 // basePrice
    );

    // Should return 3 one-hour slots
    expect(slots).toHaveLength(3);
    expect(slots[0]).toEqual(expect.objectContaining({
      start_datetime: '2026-06-10T10:00:00.000Z',
      end_datetime: '2026-06-10T11:00:00.000Z',
      status: 'OPEN',
      price: 1000,
    }));
    expect(slots[1].start_datetime).toBe('2026-06-10T11:00:00.000Z');
    expect(slots[2].start_datetime).toBe('2026-06-10T12:00:00.000Z');
  });

  it('filters out slots that overlap with booked intervals', async () => {
    const testDate = new Date(2026, 5, 10);

    // 1. Mock availabilities (10:00 to 14:00 UTC) -> 4 slots ideally
    vi.mocked(availabilityService.getAvailabilities).mockResolvedValue([
      {
        id: 1,
        field_id: 1,
        start_datetime: '2026-06-10T10:00:00Z',
        end_datetime: '2026-06-10T14:00:00Z',
      } as any,
    ]);

    // 2. Mock booked interval (11:00 to 12:00 UTC)
    vi.mocked(authorizedFetch).mockImplementation(async (url) => {
      if (typeof url === 'string' && url.includes('/booked-intervals')) {
        return [{ start_datetime: '2026-06-10T11:00:00Z', end_datetime: '2026-06-10T12:00:00Z' }];
      }
      return [];
    });

    const slots = await bookingService.getBookableIntervals(1, 1, testDate, 60, 1000);

    // Should return 3 slots (10-11, 12-13, 13-14)
    expect(slots).toHaveLength(3);
    expect(slots[0].start_datetime).toBe('2026-06-10T10:00:00.000Z');
    expect(slots[1].start_datetime).toBe('2026-06-10T12:00:00.000Z');
    expect(slots[2].start_datetime).toBe('2026-06-10T13:00:00.000Z');
  });

  it('applies pricing rules matching the slot time', async () => {
    const testDate = new Date(2026, 5, 10); // Wednesday

    vi.mocked(availabilityService.getAvailabilities).mockResolvedValue([
      {
        id: 1,
        field_id: 1,
        start_datetime: '2026-06-10T10:00:00Z',
        end_datetime: '2026-06-10T12:00:00Z',
      } as any,
    ]);

    vi.mocked(authorizedFetch).mockImplementation(async (url) => {
      if (typeof url === 'string' && url.includes('/pricing-rule')) {
        return [
          {
            field_type_id: 1,
            day_of_week: 3, // Wednesday
            start_time: '11:00:00',
            end_time: '12:00:00',
            discount_percentage: 20,
          }
        ];
      }
      return [];
    });

    const slots = await bookingService.getBookableIntervals(1, 1, testDate, 60, 1000);

    expect(slots).toHaveLength(2);
    // 10:00 slot - no discount
    expect(slots[0].price).toBe(1000);
    // 11:00 slot - 20% discount
    expect(slots[1].price).toBe(800);
  });
});
