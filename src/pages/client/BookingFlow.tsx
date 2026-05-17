import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { bookingService } from "../../services/bookingService";
import {
  BookingIntervalOption,
  Field,
  FieldType,
  FieldTypeDurationPrice,
  TimeSlotStatusEnum,
  Reservation,
} from "../../models";
import { addDays, format, parseISO, startOfDay, subDays } from "date-fns";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Calendar as CalendarIcon,
  CreditCard,
} from "lucide-react";
import { fieldService } from "../../services/fieldService";

export default function BookingFlow() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [selectedType, setSelectedType] = useState<FieldType | null>(null);
  const [availableFields, setAvailableFields] = useState<Field[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));
  const [durationPrices, setDurationPrices] = useState<FieldTypeDurationPrice[]>([]);
  const [selectedDurationMinutes, setSelectedDurationMinutes] = useState<number>(60);

  const [slotsByField, setSlotsByField] = useState<Record<number, BookingIntervalOption[]>>({});
  const [selectedSlot, setSelectedSlot] = useState<(BookingIntervalOption & {
    field_id: number;
    field_name: string;
  }) | null>(null);

  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);

  const depositPercentage = Number((import.meta as any).env?.VITE_DEPOSIT_PERCENTAGE) || 50;

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    const loadTypes = async () => {
      setLoading(true);
      const types = await bookingService.getFieldTypes();
      setFieldTypes(types);
      setLoading(false);
    };
    loadTypes();
  }, [user, navigate]);

  const loadTimeSlotsForDate = async (
    date: Date,
    fieldsOverride?: Field[],
    durationPricesOverride?: FieldTypeDurationPrice[],
    durationOverride?: number,
  ) => {
    const fieldsToUse = fieldsOverride ?? availableFields;
    const durationRows = durationPricesOverride ?? durationPrices;

    if (!selectedType || fieldsToUse.length === 0) {
      setSlotsByField({});
      return;
    }

    setSelectedSlot(null);
    const selectedDurationPrice = durationRows.find(
      (durationPrice) => durationPrice.slot_duration_minutes === (durationOverride ?? selectedDurationMinutes),
    );

    if (!selectedDurationPrice) {
      setSlotsByField({});
      return;
    }

    const entries = await Promise.all(
      fieldsToUse.map(async (field) => {
        const slots = await bookingService.getBookableIntervals(
          field.id,
          selectedType.id,
          date,
          selectedDurationPrice.slot_duration_minutes,
          selectedDurationPrice.price_per_slot,
        );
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
    setStep(2);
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
      await loadTimeSlotsForDate(startOfDay(new Date()), fields, sortedDurationPrices, firstDuration);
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

  const handleSelectSlot = (slot: BookingIntervalOption, field: Field) => {
    const slotStart = parseISO(slot.start_datetime);
    if (slot.status === TimeSlotStatusEnum.OPEN && slotStart > new Date()) {
      setSelectedSlot({
        ...slot,
        field_id: field.id,
        field_name: field.name,
      });
      setStep(3);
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

  const handleConfirm = async () => {
    if (!selectedSlot || !user) return;
    if (parseISO(selectedSlot.start_datetime) <= new Date()) {
      alert("This interval has already passed");
      setStep(2);
      return;
    }
    setLoading(true);
    try {
      const res = await bookingService.createReservation({
        field_id: selectedSlot.field_id,
        start_datetime: selectedSlot.start_datetime,
        end_datetime: selectedSlot.end_datetime,
      });
      
      if (res.preferenceUrl) {
        setRedirecting(true);
        setTimeout(() => {
          window.location.href = res.preferenceUrl!;
        }, 1500);
      } else {
        setReservation(res);
        setStep(4);
      }
    } catch (e) {
      alert("Failed to book slot");
      setLoading(false);
    }
  };

  const fieldSlotsWithBounds = Object.entries(slotsByField)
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

  const minStartMs = fieldSlotsWithBounds.length > 0 ? fieldSlotsWithBounds[0].startMs : null;
  const maxEndMs = fieldSlotsWithBounds.length > 0 ? fieldSlotsWithBounds[fieldSlotsWithBounds.length - 1].endMs : null;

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
  const stepMs = boundaryDiffsMs.length > 0 ? Math.min(...boundaryDiffsMs) : defaultStepMs;

  const timelineMs: number[] = [];
  if (minStartMs !== null && maxEndMs !== null) {
    for (let cursor = minStartMs; cursor < maxEndMs; cursor += stepMs) {
      timelineMs.push(cursor);
    }
  }

  const slotsByFieldAndStart = new Map<number, Map<number, (typeof fieldSlotsWithBounds)[number]>>();
  for (const field of availableFields) {
    slotsByFieldAndStart.set(field.id, new Map());
  }
  for (const slot of fieldSlotsWithBounds) {
    const byStart = slotsByFieldAndStart.get(slot.fieldId);
    if (byStart) {
      byStart.set(slot.startMs, slot);
    }
  }

  const occupiedRowsByField = new Map<number, Set<number>>();
  for (const field of availableFields) {
    occupiedRowsByField.set(field.id, new Set());
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Book a Field
        </h1>
        <p className="text-stone-500 mt-2">
          Select a sport, choose a time, and confirm your reservation.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-stone-200 -z-10 rounded-full"></div>
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 -z-10 rounded-full transition-all duration-300"
          style={{ width: `${((step - 1) / 3) * 100}%` }}
        ></div>

        {["Sport", "Time", "Confirm", "Done"].map((label, i) => (
          <div
            key={label}
            className="flex flex-col items-center gap-2 bg-stone-50 px-2"
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                step > i + 1
                  ? "bg-emerald-500 text-white"
                  : step === i + 1
                    ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                    : "bg-stone-200 text-stone-500"
              }`}
            >
              {step > i + 1 ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
            </div>
            <span
              className={`text-xs font-medium ${step >= i + 1 ? "text-stone-900" : "text-stone-400"}`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 md:p-8">
        {loading && step < 4 ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          </div>
        ) : (
          <>
            {/* Step 1: Select Field Type */}
            {step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fieldTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => handleSelectType(type)}
                    className="flex flex-col items-start p-6 rounded-xl border-2 border-stone-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all text-left group"
                  >
                    <h3 className="text-xl font-bold text-stone-900 group-hover:text-emerald-700">
                      {type.name}
                    </h3>
                    <div className="mt-4 flex items-center gap-4 text-sm text-stone-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />{" "}
                        Multiple durations
                      </span>
                      <span className="flex items-center gap-1">
                        <CreditCard className="w-4 h-4" /> From $
                        variable
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Select Time Slot */}
            {step === 2 && selectedType && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">
                    Available Slots for {selectedType.name}
                  </h3>
                  <button
                    onClick={() => {
                      setStep(1);
                      setAvailableFields([]);
                      setSelectedDate(startOfDay(new Date()));
                      setDurationPrices([]);
                      setSlotsByField({});
                    }}
                    className="text-sm text-emerald-600 font-medium hover:underline"
                  >
                    Change Sport
                  </button>
                </div>

                <div className="mb-3">
                  <select
                    value={selectedDurationMinutes}
                    onChange={(e) => handleChangeDuration(Number(e.target.value))}
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700"
                  >
                    {durationPrices.map((durationPrice) => (
                      <option key={durationPrice.id} value={durationPrice.slot_duration_minutes}>
                        {durationPrice.slot_duration_minutes} min (${durationPrice.price_per_slot})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <button
                    type="button"
                    onClick={() => handleChangeDate(subDays(selectedDate, 1))}
                    disabled={startOfDay(selectedDate).getTime() <= startOfDay(new Date()).getTime()}
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-stone-50"
                  >
                    Previous Day
                  </button>

                  <input
                    type="date"
                    value={format(selectedDate, "yyyy-MM-dd")}
                    min={format(startOfDay(new Date()), "yyyy-MM-dd")}
                    onChange={(e) => {
                      const nextDate = e.target.value
                        ? new Date(`${e.target.value}T00:00:00`)
                        : startOfDay(new Date());
                      handleChangeDate(nextDate);
                    }}
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700"
                  />

                  <button
                    type="button"
                    onClick={() => handleChangeDate(addDays(selectedDate, 1))}
                    className="px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    Next Day
                  </button>

                  <span className="text-sm text-stone-500 ml-1">
                    {format(selectedDate, "EEEE, MMMM d")}
                  </span>
                </div>

                <div className="overflow-x-auto border border-stone-200 rounded-xl">
                  {availableFields.length > 0 && timelineMs.length > 0 ? (
                    <table className="w-full min-w-[700px] border-collapse">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200">
                          <th className="text-left p-3 text-xs font-semibold text-stone-500 border-r border-stone-200 w-28">
                            Time
                          </th>
                          {availableFields.map((field) => (
                            <th key={field.id} className="text-left p-3 text-xs font-semibold text-stone-500 border-r border-stone-200 last:border-r-0">
                              {field.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {timelineMs.map((timeMs, rowIndex) => {
                          const rowEndMs = Math.min(timeMs + stepMs, maxEndMs ?? (timeMs + stepMs));

                          return (
                            <tr key={timeMs} className="border-b border-stone-100 last:border-b-0">
                              <td className="p-3 text-sm text-stone-600 font-mono border-r border-stone-100 align-top">
                                {format(new Date(timeMs), "HH:mm")}
                                <div className="text-xs text-stone-400 mt-1">
                                  - {format(new Date(rowEndMs), "HH:mm")}
                                </div>
                              </td>

                              {availableFields.map((field) => {
                                const occupied = occupiedRowsByField.get(field.id);
                                if (!occupied) {
                                  return null;
                                }

                                if (occupied.has(rowIndex)) {
                                  return null;
                                }

                                const slot = slotsByFieldAndStart.get(field.id)?.get(timeMs);
                                let rowSpan = 1;

                                if (slot) {
                                  const durationMs = slot.endMs - slot.startMs;
                                  const estimatedRowSpan = Math.max(1, Math.ceil(durationMs / stepMs));
                                  rowSpan = Math.min(estimatedRowSpan, timelineMs.length - rowIndex);

                                  for (let i = 1; i < rowSpan; i += 1) {
                                    occupied.add(rowIndex + i);
                                  }
                                }

                                const slotCardMinHeight = `${Math.max(56, rowSpan * 56)}px`;

                                if (!slot) {
                                  return (
                                    <td key={`${field.id}-${timeMs}`} rowSpan={rowSpan} className="p-2 border-r border-stone-100 last:border-r-0 align-top">
                                      <div style={{ minHeight: slotCardMinHeight }} className="rounded-lg bg-stone-50 text-stone-300 text-xs flex items-center justify-center">
                                        -
                                      </div>
                                    </td>
                                  );
                                }

                                const isPast = slot.startMs <= Date.now();
                                const isOpen = slot.status === TimeSlotStatusEnum.OPEN;
                                const isSelectable = isOpen && !isPast;

                                return (
                                  <td key={`${field.id}-${timeMs}`} rowSpan={rowSpan} className="p-2 border-r border-stone-100 last:border-r-0 align-top">
                                    <button
                                      style={{ minHeight: slotCardMinHeight }}
                                      disabled={!isSelectable}
                                      onClick={() => handleSelectSlot(slot, field)}
                                      className={`w-full rounded-lg border text-sm font-semibold transition-colors ${
                                        isSelectable
                                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                          : "border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed"
                                      }`}
                                    >
                                      {isSelectable ? `$${slot.price}` : isPast ? "PAST" : slot.status}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-8 text-stone-500">
                      No slots available for {format(selectedDate, "EEEE, MMMM d")}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && selectedSlot && selectedType && (
              <div className="max-w-md mx-auto">
                {redirecting ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <CreditCard className="w-8 h-8 text-blue-600 animate-pulse" />
                    </div>
                    <h2 className="text-2xl font-bold text-stone-900 mb-2">
                      Redirecting to MercadoPago...
                    </h2>
                    <p className="text-stone-500 mb-6">
                      You will be redirected to complete your deposit payment.
                    </p>
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="bg-stone-50 rounded-xl p-6 border border-stone-200 mb-6">
                      <h3 className="text-lg font-bold text-stone-900 mb-4 border-b border-stone-200 pb-4">
                        Reservation Summary
                      </h3>

                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-stone-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-stone-500 font-medium">
                              Sport & Field
                            </p>
                            <p className="text-base font-semibold text-stone-900">
                              {selectedType.name} - {selectedSlot.field_name}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <CalendarIcon className="w-5 h-5 text-stone-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-stone-500 font-medium">
                              Date & Time
                            </p>
                            <p className="text-base font-semibold text-stone-900">
                              {format(
                                parseISO(selectedSlot.start_datetime),
                                "EEEE, MMMM d, yyyy",
                              )}
                            </p>
                            <p className="text-stone-600">
                              {format(
                                parseISO(selectedSlot.start_datetime),
                                "HH:mm",
                              )}{" "}
                              -{" "}
                              {format(parseISO(selectedSlot.end_datetime), "HH:mm")}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-stone-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-stone-600 font-medium">
                            Total Price
                          </span>
                          <span className="text-2xl font-bold text-emerald-600">
                            ${selectedSlot.price}
                          </span>
                        </div>

                        {selectedSlot.price > 0 && (
                          <div className="bg-white rounded-lg border border-stone-200 p-4 space-y-2">
                            <div className="flex items-center gap-2 mb-2">
                              <CreditCard className="w-4 h-4 text-blue-500" />
                              <span className="text-sm font-semibold text-stone-700">
                                Payment Breakdown
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-stone-500">
                                Deposit (seña) — {depositPercentage}%
                              </span>
                              <span className="font-semibold text-blue-600">
                                ${Math.round(selectedSlot.price * depositPercentage / 100)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-stone-500">
                                Remainder — payable in person
                              </span>
                              <span className="font-semibold text-stone-600">
                                ${selectedSlot.price - Math.round(selectedSlot.price * depositPercentage / 100)}
                              </span>
                            </div>
                            <p className="text-xs text-stone-400 pt-1 border-t border-stone-100">
                              You will be redirected to MercadoPago to pay the deposit.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setStep(2)}
                        className="flex-1 py-3 px-4 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 transition-colors"
                      >
                        Back
                      </button>
                      <button
                        onClick={handleConfirm}
                        className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && reservation && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-stone-900 mb-2">
                  Booking Confirmed!
                </h2>
                <p className="text-stone-500 mb-8">
                  Your reservation #{reservation.id} has been successfully
                  created.
                </p>

                <button
                  onClick={() => {
                    setStep(1);
                    setSelectedType(null);
                    setAvailableFields([]);
                    setSelectedSlot(null);
                    setReservation(null);
                    setSlotsByField({});
                    setDurationPrices([]);
                  }}
                  className="py-3 px-6 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-800 transition-colors"
                >
                  Book Another Field
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
