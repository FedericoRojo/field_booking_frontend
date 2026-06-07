import { useState, useEffect } from "react";
import { startOfDay } from "date-fns";
import { bookingService } from "../services/bookingService";
import { fieldService } from "../services/fieldService";
import { useTenant } from "../contexts/TenantContext";
import {
  BookingIntervalOption,
  Field,
  FieldType,
  FieldTypeDurationPrice,
} from "../models";

export function useBookingEngine() {
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [selectedType, setSelectedType] = useState<FieldType | null>(null);
  const [availableFields, setAvailableFields] = useState<Field[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));
  const [durationPrices, setDurationPrices] = useState<FieldTypeDurationPrice[]>([]);
  const [selectedDurationMinutes, setSelectedDurationMinutes] = useState<number>(60);
  const [slotsByField, setSlotsByField] = useState<Record<number, BookingIntervalOption[]>>({});
  const [loading, setLoading] = useState(false);
  const { tenant } = useTenant();
  const depositPercentage = tenant?.businessConfig?.deposit_percentage;
  if (depositPercentage === undefined || depositPercentage === null) {
    throw new Error("Deposit Percentage no definido");
  }

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const types = await bookingService.getFieldTypes();
      setFieldTypes(types);
    } catch (error) {
      console.error("Error al cargar datos iniciales", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadTimeSlotsForDate = async (
    date: Date,
    fieldsOverride?: Field[],
    durationPricesOverride?: FieldTypeDurationPrice[],
    durationOverride?: number,
    typeOverride?: FieldType,
  ) => {
    const fieldsToUse = fieldsOverride ?? availableFields;
    const durationRows = durationPricesOverride ?? durationPrices;
    const typeToUse = typeOverride ?? selectedType;

    if (!typeToUse || fieldsToUse.length === 0) {
      setSlotsByField({});
      return;
    }

    const selectedDurationPrice = durationRows.find(
      (durationPrice) => durationPrice.slot_duration_minutes === (durationOverride ?? selectedDurationMinutes),
    );

    if (!selectedDurationPrice) {
      setSlotsByField({});
      return;
    }

    const anticipationMinutes = tenant?.businessConfig?.min_booking_anticipation_minutes ?? 0;
    const nowMs = Date.now();

    const entries = await Promise.all(
      fieldsToUse.map(async (field) => {
        let slots = await bookingService.getBookableIntervals(
          field.id,
          typeToUse.id,
          date,
          selectedDurationPrice.slot_duration_minutes,
          selectedDurationPrice.price_per_slot,
        );

        slots = slots.filter((slot) => {
          const slotStartMs = new Date(slot.start_datetime).getTime();
          return slotStartMs - nowMs >= anticipationMinutes * 60000;
        });

        return [field.id, slots] as const;
      }),
    );

    const nextSlotsByField: Record<number, BookingIntervalOption[]> = {};
    for (const [fieldId, slots] of entries) {
      nextSlotsByField[fieldId] = slots;
    }

    setSlotsByField(nextSlotsByField);
  };

  const handleSelectType = async (type: FieldType) => {
    setSelectedType(type);
    setLoading(true);
    setSelectedDate(startOfDay(new Date()));

    const availableDurationPrices = await fieldService.getFieldTypeDurationPrices(type.id);
    const sortedDurationPrices = [...availableDurationPrices].sort(
      (left, right) => left.slot_duration_minutes - right.slot_duration_minutes,
    );
    setDurationPrices(sortedDurationPrices);

    const firstDuration = sortedDurationPrices[0]?.slot_duration_minutes ?? 60;
    setSelectedDurationMinutes(firstDuration);

    const fields = await bookingService.getFieldsByType(type.id);
    setAvailableFields(fields);

    if (fields.length > 0 && sortedDurationPrices.length > 0) {
      await loadTimeSlotsForDate(startOfDay(new Date()), fields, sortedDurationPrices, firstDuration, type);
    } else {
      setSlotsByField({});
    }

    setLoading(false);
  };

  const handleChangeDate = async (date: Date) => {
    const normalizedDate = startOfDay(date);
    setSelectedDate(normalizedDate);
    setLoading(true);
    try {
      await loadTimeSlotsForDate(normalizedDate);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeDuration = async (durationMinutes: number) => {
    setSelectedDurationMinutes(durationMinutes);
    setLoading(true);
    try {
      await loadTimeSlotsForDate(selectedDate, undefined, undefined, durationMinutes);
    } finally {
      setLoading(false);
    }
  };

  const refreshSlots = async () => {
    setLoading(true);
    try {
      await loadTimeSlotsForDate(selectedDate);
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setSelectedType(null);
    setAvailableFields([]);
    setSlotsByField({});
    setDurationPrices([]);
    setSelectedDate(startOfDay(new Date()));
  };

  return {
    fieldTypes,
    selectedType,
    availableFields,
    selectedDate,
    durationPrices,
    selectedDurationMinutes,
    slotsByField,
    loading,
    depositPercentage,
    setLoading,
    handleSelectType,
    handleChangeDate,
    handleChangeDuration,
    refreshSlots,
    clearSelection
  };
}
