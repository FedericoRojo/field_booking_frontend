import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { parseISO, addDays } from "date-fns";
import { useAuth } from "../../../contexts/AuthContext";
import { useTenant } from "../../../contexts/TenantContext";
import { bookingService } from "../../../services/bookingService";
import {
  BookingIntervalOption,
  Field,
  TimeSlotStatusEnum,
  Reservation,
} from "../../../models";
import { useBookingEngine } from "../../../hooks/useBookingEngine";
import { useNotification } from "../../../contexts/NotificationContext";

export function useBookingFlow() {
  const { user, loading } = useAuth();
  const { tenant } = useTenant();
  const navigate = useNavigate();
  const engine = useBookingEngine();
  const { showNotification } = useNotification();

  const [step, setStep] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState<(BookingIntervalOption & {
    field_id: number;
    field_name: string;
  }) | null>(null);

  const [redirecting, setRedirecting] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  const handleSelectType = async (type: any) => {
    setStep(2);
    setSelectedSlot(null);
    await engine.handleSelectType(type);
  };

  const handleChangeDate = async (date: Date) => {
    setSelectedSlot(null);
    await engine.handleChangeDate(date);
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
    setSelectedSlot(null);
    await engine.handleChangeDuration(durationMinutes);
  };

  const handleConfirm = async () => {
    if (!selectedSlot || !user) return;
    if (parseISO(selectedSlot.start_datetime) <= new Date()) {
      showNotification(
        "update",
        "Turno expirado",
        "Este horario ya pasó. Por favor, elegí otro turno disponible.",
      );
      setStep(2);
      return;
    }

    const maxDays = tenant?.businessConfig.max_booking_anticipation_days ?? 30;
    const maxDate = addDays(new Date(), maxDays);
    if (parseISO(selectedSlot.start_datetime) > maxDate) {
      showNotification(
        "error",
        "Fecha no permitida",
        `Solo puedes reservar con hasta ${maxDays} días de anticipación.`,
      );
      return;
    }

    engine.setLoading(true);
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
      showNotification(
        "error",
        "Error al reservar",
        "No se pudo completar la reserva. Intentá de nuevo.",
      );
      engine.setLoading(false);
    }
  };

  const resetFlow = () => {
    setStep(1);
    setSelectedSlot(null);
    setReservation(null);
    engine.clearSelection();
  };

  const handleChangeSport = () => {
    setStep(1);
    setSelectedSlot(null);
    engine.clearSelection();
  };

  const goBackToStep = (stepNumber: number) => {
    setStep(stepNumber);
  };

  return {
    ...engine,
    step,
    selectedSlot,
    redirecting,
    reservation,
    handleSelectType,
    handleChangeDate,
    handleSelectSlot,
    handleChangeDuration,
    handleConfirm,
    resetFlow,
    handleChangeSport,
    goBackToStep
  };
}
