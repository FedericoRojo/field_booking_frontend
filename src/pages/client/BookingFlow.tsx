import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { bookingService } from "../../services/bookingService";
import {
  FieldType,
  TimeSlot,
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

export default function BookingFlow() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [selectedType, setSelectedType] = useState<FieldType | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));

  const [timeSlots, setTimeSlots] = useState<
    (TimeSlot & { status: TimeSlotStatusEnum; price: number })[]
  >([]);
  const [selectedSlot, setSelectedSlot] = useState<
    (TimeSlot & { status: TimeSlotStatusEnum; price: number }) | null
  >(null);

  const [loading, setLoading] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);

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
    fieldIdOverride?: number,
  ) => {
    const fieldId = fieldIdOverride ?? selectedFieldId;
    if (!fieldId) {
      setTimeSlots([]);
      return;
    }

    setSelectedSlot(null);
    const slots = await bookingService.getTimeSlots(fieldId, date);
    setTimeSlots(slots);
  };

  const handleSelectType = async (type: FieldType) => {
    setSelectedType(type);
    setStep(2);
    setLoading(true);
    setSelectedDate(startOfDay(new Date()));

    const fields = await bookingService.getFieldsByType(type.id);
    if (fields.length > 0) {
      setSelectedFieldId(fields[0].id);
      await loadTimeSlotsForDate(startOfDay(new Date()), fields[0].id);
    } else {
      setSelectedFieldId(null);
      setTimeSlots([]);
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

  const handleSelectSlot = (
    slot: TimeSlot & { status: TimeSlotStatusEnum; price: number },
  ) => {
    const slotStart = parseISO(slot.start_datetime);
    if (slot.status === TimeSlotStatusEnum.OPEN && slotStart > new Date()) {
      setSelectedSlot(slot);
      setStep(3);
    }
  };

  const handleConfirm = async () => {
    if (!selectedSlot || !user) return;
    if (parseISO(selectedSlot.start_datetime) <= new Date()) {
      alert("This timeslot has already passed");
      setStep(2);
      return;
    }
    setLoading(true);
    try {
      const res = await bookingService.createReservation(selectedSlot.id);
      setReservation(res);
      setStep(4);
    } catch (e) {
      alert("Failed to book slot");
    } finally {
      setLoading(false);
    }
  };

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
                        {type.slot_duration_minutes} min
                      </span>
                      <span className="flex items-center gap-1">
                        <CreditCard className="w-4 h-4" /> From $
                        {type.price_per_slot}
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
                      setSelectedFieldId(null);
                      setSelectedDate(startOfDay(new Date()));
                      setTimeSlots([]);
                    }}
                    className="text-sm text-emerald-600 font-medium hover:underline"
                  >
                    Change Sport
                  </button>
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

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {timeSlots.map((slot) => {
                    const start = parseISO(slot.start_datetime);
                    const end = parseISO(slot.end_datetime);
                    const isPast = start <= new Date();
                    const isOpen = slot.status === TimeSlotStatusEnum.OPEN;
                    const isSelectable = isOpen && !isPast;

                    return (
                      <button
                        key={slot.id}
                        disabled={!isSelectable}
                        onClick={() => handleSelectSlot(slot)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                          isSelectable
                            ? "border-stone-200 hover:border-emerald-500 hover:bg-emerald-50 cursor-pointer"
                            : "border-stone-100 bg-stone-50 opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <span
                          className={`text-lg font-bold ${isOpen ? "text-stone-900" : "text-stone-400"}`}
                        >
                          {format(start, "HH:mm")}
                        </span>
                        <span className="text-xs text-stone-500 mt-1">
                          {format(start, "HH:mm")} - {format(end, "HH:mm")}
                        </span>
                        {isSelectable && (
                          <span className="mt-2 text-sm font-semibold text-emerald-600">
                            ${slot.price}
                          </span>
                        )}
                        {!isSelectable && (
                          <span className="mt-2 text-xs font-medium text-stone-400 uppercase tracking-wider">
                            {isPast ? "PAST" : slot.status}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {timeSlots.length === 0 && (
                    <div className="col-span-full text-center py-8 text-stone-500">
                      No slots available for {format(selectedDate, "EEEE, MMMM d")}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && selectedSlot && selectedType && (
              <div className="max-w-md mx-auto">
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
                          {selectedType.name}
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

                  <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between">
                    <span className="text-stone-600 font-medium">
                      Total Price
                    </span>
                    <span className="text-2xl font-bold text-emerald-600">
                      ${selectedSlot.price}
                    </span>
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
                    setSelectedSlot(null);
                    setReservation(null);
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
