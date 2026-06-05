import { Clock, CreditCard } from "lucide-react";
import { useBookingFlow } from "./hooks/useBookingFlow";
import { StepProgressBar } from "../../components/StepProgressBar";
import { BookingSuccess } from "./components/BookingFlow/steps/BookingSuccess";
import { TimeSlotPicker } from "./components/BookingFlow/steps/TimeSlotPicker";
import { BookingSummary } from "./components/BookingFlow/steps/BookingSummary";

export default function BookingFlow() {
  const {
    step,
    fieldTypes,
    selectedType,
    availableFields,
    selectedDate,
    durationPrices,
    selectedDurationMinutes,
    slotsByField,
    selectedSlot,
    loading,
    redirecting,
    reservation,
    depositPercentage,
    handleSelectType,
    handleChangeDate,
    handleSelectSlot,
    handleChangeDuration,
    handleConfirm,
    resetFlow,
    handleChangeSport,
    goBackToStep
  } = useBookingFlow();



  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Reservar una Cancha
        </h1>
        <p className="text-stone-500 mt-2">
          Selecciona un deporte, elige un horario y confirma tu reserva.
        </p>
      </div>

      {/* Progress Bar */}
      <StepProgressBar currentStep={step} steps={["Deporte", "Horario", "Confirmar", "Listo"]} />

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
                        Múltiples duraciones
                      </span>
                      <span className="flex items-center gap-1">
                        <CreditCard className="w-4 h-4" /> Desde $
                        variable
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Select Time Slot */}
            {step === 2 && selectedType && (
              <TimeSlotPicker
                selectedType={selectedType}
                durationPrices={durationPrices}
                selectedDurationMinutes={selectedDurationMinutes}
                selectedDate={selectedDate}
                availableFields={availableFields}
                slotsByField={slotsByField}
                onChangeSport={handleChangeSport}
                onChangeDuration={handleChangeDuration}
                onChangeDate={handleChangeDate}
                onSelectSlot={handleSelectSlot}
              />
            )}

            {/* Step 3: Confirm */}
            {step === 3 && selectedSlot && selectedType && (
              <BookingSummary
                selectedSlot={selectedSlot}
                selectedType={selectedType}
                depositPercentage={depositPercentage}
                redirecting={redirecting}
                onConfirm={handleConfirm}
                onBack={() => goBackToStep(2)}
              />
            )}

            {/* Step 4: Success */}
            {step === 4 && reservation && (
              <BookingSuccess reservation={reservation} onReset={resetFlow} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
