import { useEffect, useState } from 'react';
import { Field, FieldType, User } from '../../models';
import { fieldService } from '../../services/fieldService';
import { reservationService } from '../../services/reservationService';
import { CalendarDays, Search, Save } from 'lucide-react';

const DAYS_OF_WEEK = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
  { id: 6, label: 'Sáb' },
  { id: 7, label: 'Dom' },
];

type SearchUser = Pick<User, 'id' | 'name' | 'email' | 'phone' | 'role_id'>;

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function FixedTurns() {
  const [fields, setFields] = useState<(Field & { fieldType: FieldType })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchingUser, setSearchingUser] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [email, setEmail] = useState('');
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);
  const [fieldId, setFieldId] = useState<string>('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  const [startTime, setStartTime] = useState('20:00');
  const [validFrom, setValidFrom] = useState(toDateInputValue(new Date()));
  const [validUntil, setValidUntil] = useState(
    toDateInputValue(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
  );

  const [error, setError] = useState('');
  const [resultMessage, setResultMessage] = useState('');

  useEffect(() => {
    const loadFields = async () => {
      try {
        setLoading(true);
        const data = await fieldService.getFields();
        setFields(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar las canchas');
      } finally {
        setLoading(false);
      }
    };

    loadFields();
  }, []);

  const handleSearchUser = async () => {
    if (!email.trim()) {
      setError('El correo electrónico es requerido');
      return;
    }

    setSearchingUser(true);
    setError('');
    setResultMessage('');

    try {
      const user = await reservationService.findUserByEmail(email);
      setSelectedUser(user);
    } catch (err) {
      setSelectedUser(null);
      setError(err instanceof Error ? err.message : 'Usuario no encontrado');
    } finally {
      setSearchingUser(false);
    }
  };

  const toggleDay = (dayId: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(dayId) ? prev.filter((day) => day !== dayId) : [...prev, dayId],
    );
  };

  const handleCreateFixedTurns = async () => {
    setError('');
    setResultMessage('');

    if (!selectedUser) {
      setError('Busca y selecciona un usuario primero');
      return;
    }

    if (!fieldId) {
      setError('Selecciona una cancha');
      return;
    }

    if (daysOfWeek.length === 0) {
      setError('Selecciona al menos un día de la semana');
      return;
    }

    if (!startTime) {
      setError('Selecciona una hora de inicio');
      return;
    }

    if (!validFrom || !validUntil || validUntil < validFrom) {
      setError('Rango de validez inválido');
      return;
    }

    setSubmitting(true);

    try {
      const result = await reservationService.createFixedTurns({
        email: selectedUser.email,
        field_id: Number(fieldId),
        days_of_week: daysOfWeek,
        start_time: startTime,
        valid_from: validFrom,
        valid_until: validUntil,
      });

      setResultMessage(
        `Se crearon ${result.createdCount} turnos fijos. Se omitieron ${result.skippedCount}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear turnos fijos');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Turnos Fijos</h1>
        <p className="text-stone-500 mt-2">
          Asigna reservas recurrentes para un usuario por día, hora, cancha y rango de fechas.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Email del Usuario</label>
          <div className="flex gap-2">
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="user@email.com"
              className="flex-1 px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
            <button
              onClick={handleSearchUser}
              disabled={searchingUser}
              className="px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50 flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              {searchingUser ? 'Buscando...' : 'Buscar'}
            </button>
          </div>

          {selectedUser && (
            <div className="mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              Usuario: <strong>{selectedUser.name}</strong> ({selectedUser.email})
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Cancha</label>
          <select
            value={fieldId}
            onChange={(event) => setFieldId(event.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          >
            <option value="">Seleccionar cancha</option>
            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name} ({field.fieldType.name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Días de la Semana</label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const selected = daysOfWeek.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    selected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {day.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Hora de Inicio</label>
            <input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Válido Desde</label>
            <input
              type="date"
              value={validFrom}
              onChange={(event) => setValidFrom(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Válido Hasta</label>
            <input
              type="date"
              value={validUntil}
              onChange={(event) => setValidUntil(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        {(error || resultMessage) && (
          <div
            className={`p-3 rounded-lg text-sm font-medium ${
              error
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            {error || resultMessage}
          </div>
        )}

        <div className="pt-2 border-t border-stone-200 flex justify-end">
          <button
            onClick={handleCreateFixedTurns}
            disabled={loading || submitting}
            className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Creando...' : 'Crear Turnos Fijos'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="mt-6 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      )}
    </div>
  );
}
