import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBookingEngine } from '../../../hooks/useBookingEngine';
import { useTenant } from '../../../contexts/TenantContext';
import { bookingService } from '../../../services/bookingService';
import { fieldService } from '../../../services/fieldService';
import { FieldType, TimeSlotStatusEnum } from '../../../models';

// Mock contexts and services
vi.mock('../../../contexts/TenantContext', () => ({
  useTenant: vi.fn(),
}));

vi.mock('../../../services/bookingService', () => ({
  bookingService: {
    getFieldTypes: vi.fn(),
    getFieldsByType: vi.fn(),
    getBookableIntervals: vi.fn(),
  },
}));

vi.mock('../../../services/fieldService', () => ({
  fieldService: {
    getFieldTypeDurationPrices: vi.fn(),
  },
}));

describe('useBookingEngine - Anticipation filtering', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('filters out slots that are closer than min_booking_anticipation_minutes', async () => {
    // Set current time to 10:00 AM UTC
    const now = new Date('2026-06-10T10:00:00Z');
    vi.setSystemTime(now);

    // Tenant requires 120 minutes (2 hours) of anticipation
    vi.mocked(useTenant).mockReturnValue({
      tenant: {
        businessConfig: {
          deposit_percentage: 50,
          min_booking_anticipation_minutes: 120,
        },
      },
    } as any);

    // Mock initial data
    vi.mocked(bookingService.getFieldTypes).mockResolvedValue([]);

    // Mock type selection data
    const mockType: FieldType = { id: 1, name: 'Futbol 5' };
    vi.mocked(fieldService.getFieldTypeDurationPrices).mockResolvedValue([
      { id: 1, field_type_id: 1, slot_duration_minutes: 60, price_per_slot: 1000 } as any
    ]);
    vi.mocked(bookingService.getFieldsByType).mockResolvedValue([
      { id: 1, name: 'Cancha 1' } as any
    ]);

    // Mock bookingService to return slots that are 1 hour away and 3 hours away
    vi.mocked(bookingService.getBookableIntervals).mockResolvedValue([
      {
        start_datetime: '2026-06-10T11:00:00Z', // 1 hour away -> should be filtered out
        end_datetime: '2026-06-10T12:00:00Z',
        status: TimeSlotStatusEnum.OPEN,
        price: 1000,
      },
      {
        start_datetime: '2026-06-10T13:00:00Z', // 3 hours away -> should be kept
        end_datetime: '2026-06-10T14:00:00Z',
        status: TimeSlotStatusEnum.OPEN,
        price: 1000,
      }
    ]);

    const { result } = renderHook(() => useBookingEngine());

    await act(async () => {
      await result.current.handleSelectType(mockType);
    });

    // Expect only the slot 3 hours away to remain
    const slotsForField1 = result.current.slotsByField[1];
    expect(slotsForField1).toBeDefined();
    expect(slotsForField1).toHaveLength(1);
    expect(slotsForField1[0].start_datetime).toBe('2026-06-10T13:00:00Z');
  });
});
