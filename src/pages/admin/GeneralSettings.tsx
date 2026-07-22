import { useEffect, useState } from "react";
import { Building2, SlidersHorizontal } from "lucide-react";
import { useTenant } from "../../contexts/TenantContext";
import { useNotification } from "../../contexts/NotificationContext";
import { tenantService } from "../../services/tenantService";

const INPUT_CLASS =
  "w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all";
const LABEL_CLASS = "block text-sm font-semibold text-stone-700 mb-1";
const HELP_CLASS = "text-xs text-stone-500 mt-1";
const PRIMARY_BTN_CLASS =
  "px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export default function GeneralSettings() {
  const { tenant, loading, error, refresh } = useTenant();
  const { showNotification } = useNotification();

  // --- Datos del complejo (perfil) ---
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // --- Reglas de reserva (business config) ---
  const [minBookingAnticipation, setMinBookingAnticipation] = useState("");
  const [maxBookingAnticipation, setMaxBookingAnticipation] = useState("");
  const [minCancellationHours, setMinCancellationHours] = useState("");
  const [depositPercentage, setDepositPercentage] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

  // Sembrar los inputs cuando el tenant se carga/actualiza.
  useEffect(() => {
    if (!tenant) return;
    setName(tenant.profile.name ?? "");
    setAddress(tenant.profile.address ?? "");
    setPhone(tenant.profile.phone ?? "");
    setMinBookingAnticipation(String(tenant.businessConfig.min_booking_anticipation_minutes));
    setMaxBookingAnticipation(String(tenant.businessConfig.max_booking_anticipation_days));
    setMinCancellationHours(String(tenant.businessConfig.min_cancellation_hours));
    setDepositPercentage(String(tenant.businessConfig.deposit_percentage));
  }, [tenant]);

  const handleSaveProfile = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      showNotification("update", "Datos incompletos", "El nombre del complejo es obligatorio.");
      return;
    }

    try {
      setSavingProfile(true);
      await tenantService.updateProfile({
        name: trimmedName,
        address: address.trim() === "" ? null : address.trim(),
        phone: phone.trim() === "" ? null : phone.trim(),
      });
      await refresh();
      showNotification("success", "Datos guardados", "Los datos del complejo se actualizaron correctamente.");
    } catch (err: any) {
      showNotification("error", "Error al guardar", err?.message || "No se pudieron guardar los datos.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveConfig = async () => {
    const minBooking = Number(minBookingAnticipation);
    const maxBooking = Number(maxBookingAnticipation);
    const minCancel = Number(minCancellationHours);
    const deposit = Number(depositPercentage);

    if (!Number.isInteger(minBooking) || minBooking < 0) {
      showNotification("update", "Valor inválido", "La anticipación mínima debe ser un entero mayor o igual a 0.");
      return;
    }
    if (!Number.isInteger(maxBooking) || maxBooking < 1) {
      showNotification("update", "Valor inválido", "La anticipación máxima debe ser un entero mayor o igual a 1.");
      return;
    }
    if (!Number.isInteger(minCancel) || minCancel < 0) {
      showNotification("update", "Valor inválido", "Las horas mínimas de cancelación deben ser un entero mayor o igual a 0.");
      return;
    }
    if (Number.isNaN(deposit) || deposit < 0 || deposit > 100) {
      showNotification("update", "Valor inválido", "El porcentaje de seña debe estar entre 0 y 100.");
      return;
    }

    try {
      setSavingConfig(true);
      await tenantService.updateBusinessConfig({
        min_booking_anticipation_minutes: minBooking,
        max_booking_anticipation_days: maxBooking,
        min_cancellation_hours: minCancel,
        deposit_percentage: deposit,
      });
      await refresh();
      showNotification("success", "Configuración guardada", "Las reglas de reserva se actualizaron correctamente.");
    } catch (err: any) {
      showNotification("error", "Error al guardar", err?.message || "No se pudo guardar la configuración.");
    } finally {
      setSavingConfig(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Configuración General</h1>
        <p className="text-stone-500 mt-2">
          Administra los datos del complejo y las reglas que gobiernan las reservas.
        </p>
        {error && (
          <div className="mt-4 bg-red-50 text-red-700 p-3 rounded-xl text-sm font-medium">
            No se pudo cargar la configuración del complejo.
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Datos del complejo */}
          <section className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                Datos del complejo
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={LABEL_CLASS} htmlFor="tenant-name">Nombre</label>
                <input
                  id="tenant-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="Nombre del complejo"
                />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="tenant-address">Dirección</label>
                <input
                  id="tenant-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="Dirección del complejo"
                />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="tenant-phone">Teléfono</label>
                <input
                  id="tenant-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="Teléfono de contacto"
                />
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={handleSaveProfile} disabled={savingProfile} className={PRIMARY_BTN_CLASS}>
                  {savingProfile ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </div>
          </section>

          {/* Reglas de reserva */}
          <section className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
                Reglas de reserva
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={LABEL_CLASS} htmlFor="min-booking">Anticipación mínima de reserva (minutos)</label>
                <input
                  id="min-booking"
                  type="number"
                  min={0}
                  step={1}
                  value={minBookingAnticipation}
                  onChange={(e) => setMinBookingAnticipation(e.target.value)}
                  className={INPUT_CLASS}
                />
                <p className={HELP_CLASS}>
                  Tiempo mínimo (en minutos) que debe faltar para el turno al momento de reservar.
                </p>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="max-booking">Anticipación máxima de reserva (días)</label>
                <input
                  id="max-booking"
                  type="number"
                  min={1}
                  step={1}
                  value={maxBookingAnticipation}
                  onChange={(e) => setMaxBookingAnticipation(e.target.value)}
                  className={INPUT_CLASS}
                />
                <p className={HELP_CLASS}>
                  Con cuántos días de anticipación como máximo se puede reservar un turno.
                </p>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="min-cancel">Horas mínimas de cancelación</label>
                <input
                  id="min-cancel"
                  type="number"
                  min={0}
                  step={1}
                  value={minCancellationHours}
                  onChange={(e) => setMinCancellationHours(e.target.value)}
                  className={INPUT_CLASS}
                />
                <p className={HELP_CLASS}>
                  Horas mínimas antes del turno para poder cancelar una reserva.
                </p>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="deposit">Porcentaje de seña (%)</label>
                <input
                  id="deposit"
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={depositPercentage}
                  onChange={(e) => setDepositPercentage(e.target.value)}
                  className={INPUT_CLASS}
                />
                <p className={HELP_CLASS}>
                  Porcentaje del valor total del turno que se cobra como seña al reservar.
                </p>
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={handleSaveConfig} disabled={savingConfig} className={PRIMARY_BTN_CLASS}>
                  {savingConfig ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
