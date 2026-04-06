import { useState, useEffect, FormEvent } from 'react';
import { Field, FieldType } from '../../models';
import { fieldService } from '../../services/fieldService';
import { availabilityService } from '../../services/availabilityService';
import { generateBulkAvailabilities, BulkAvailabilityFormData } from '../../utils/availabilityUtils';
import { X } from 'lucide-react';

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

const DAYS_OF_WEEK = [
  { id: 1, name: 'Mon' },
  { id: 2, name: 'Tue' },
  { id: 3, name: 'Wed' },
  { id: 4, name: 'Thu' },
  { id: 5, name: 'Fri' },
  { id: 6, name: 'Sat' },
  { id: 0, name: 'Sun' },
];

function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BulkAvailabilityForm({ onClose, onSuccess }: Props) {
  const [fields, setFields] = useState<(Field & { fieldType: FieldType })[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<BulkAvailabilityFormData>({
    startTime: '08:00',
    endTime: '20:00',
    selectedDays: [],
    selectedFieldIds: [],
    validFrom: toLocalDateInputValue(new Date()),
    validUntil: toLocalDateInputValue(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)), // +30 days
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const flds = await fieldService.getFields();
        setFields(flds);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const toggleDay = (dayId: number) => {
    setFormData(prev => ({
      ...prev,
      selectedDays: prev.selectedDays.includes(dayId)
        ? prev.selectedDays.filter(d => d !== dayId)
        : [...prev.selectedDays, dayId]
    }));
  };

  const toggleField = (fieldId: number) => {
    setFormData(prev => ({
      ...prev,
      selectedFieldIds: prev.selectedFieldIds.includes(fieldId)
        ? prev.selectedFieldIds.filter(f => f !== fieldId)
        : [...prev.selectedFieldIds, fieldId]
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.selectedDays.length === 0) return alert('Select at least one day');
    if (formData.selectedFieldIds.length === 0) return alert('Select at least one field');
    if (formData.startTime >= formData.endTime) return alert('Start time must be before end time');

    setSubmitting(true);
    try {
      const generatedAvailabilities = generateBulkAvailabilities(formData);
      await availabilityService.createBulkAvailabilities(generatedAvailabilities);
      onSuccess();
    } catch (error) {
      console.error(error);
      alert('Failed to save schedule');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-stone-200 overflow-hidden max-h-[calc(100vh-2rem)] flex flex-col">
      <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
        <h2 className="text-xl font-bold text-stone-900">Add Bulk Schedule</h2>
        <button onClick={onClose} className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-200 rounded-lg transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
        {/* Time Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Start Time</label>
            <input
              type="time"
              required
              value={formData.startTime}
              onChange={e => setFormData({ ...formData, startTime: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">End Time</label>
            <input
              type="time"
              required
              value={formData.endTime}
              onChange={e => setFormData({ ...formData, endTime: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Day Toggles */}
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Days of Week</label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map(day => {
              const isSelected = formData.selectedDays.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isSelected 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {day.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Field Selection */}
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Apply to Fields</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fields.map(field => {
              const isSelected = formData.selectedFieldIds.includes(field.id);
              return (
                <label 
                  key={field.id} 
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                    isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleField(field.id)}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <div>
                    <div className="font-semibold text-stone-900">{field.name}</div>
                    <div className="text-xs text-stone-500">{field.fieldType.name}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Valid From</label>
            <input
              type="date"
              required
              value={formData.validFrom}
              onChange={e => setFormData({ ...formData, validFrom: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Valid Until</label>
            <input
              type="date"
              required
              value={formData.validUntil}
              onChange={e => setFormData({ ...formData, validUntil: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-stone-200 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              'Generate & Save Schedule'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
