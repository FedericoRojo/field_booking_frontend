import { useEffect, useState } from 'react';
import { Field, FieldType, User } from '../../models';
import { fieldService } from '../../services/fieldService';
import { reservationService } from '../../services/reservationService';
import { CalendarDays, Search, Save } from 'lucide-react';

const DAYS_OF_WEEK = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 7, label: 'Sun' },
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
        setError(err instanceof Error ? err.message : 'Failed to load fields');
      } finally {
        setLoading(false);
      }
    };

    loadFields();
  }, []);

  const handleSearchUser = async () => {
    if (!email.trim()) {
      setError('Email is required');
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
      setError(err instanceof Error ? err.message : 'User not found');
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
      setError('Search and select a user first');
      return;
    }

    if (!fieldId) {
      setError('Select a field');
      return;
    }

    if (daysOfWeek.length === 0) {
      setError('Select at least one day of week');
      return;
    }

    if (!startTime) {
      setError('Select a start time');
      return;
    }

    if (!validFrom || !validUntil || validUntil < validFrom) {
      setError('Invalid validity range');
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
        `Created ${result.createdCount} fixed turns. Skipped ${result.skippedCount}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create fixed turns');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Fixed Turns</h1>
        <p className="text-stone-500 mt-2">
          Assign recurring reservations for a user by weekday, hour, field, and date range.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">User Email</label>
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
              {searchingUser ? 'Searching...' : 'Search'}
            </button>
          </div>

          {selectedUser && (
            <div className="mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              User: <strong>{selectedUser.name}</strong> ({selectedUser.email})
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Field</label>
          <select
            value={fieldId}
            onChange={(event) => setFieldId(event.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          >
            <option value="">Select field</option>
            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name} ({field.fieldType.name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Days of Week</label>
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
            <label className="block text-sm font-semibold text-stone-700 mb-1">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Valid From</label>
            <input
              type="date"
              value={validFrom}
              onChange={(event) => setValidFrom(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Valid Until</label>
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
            {submitting ? 'Creating...' : 'Create Fixed Turns'}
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
