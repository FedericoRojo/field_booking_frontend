import { FormEvent, useEffect, useState } from 'react';
import { FieldType } from '../../models';
import { fieldService } from '../../services/fieldService';
import { pricingRuleService } from '../../services/pricingRuleService';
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
  { id: 7, name: 'Sun' },
];

export default function PricingRuleForm({ onClose, onSuccess }: Props) {
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedFieldTypeId, setSelectedFieldTypeId] = useState<number | ''>('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('12:00');
  const [pricePerSlot, setPricePerSlot] = useState('');

  useEffect(() => {
    const loadFieldTypes = async () => {
      try {
        const data = await fieldService.getFieldTypes();
        setFieldTypes(data);
      } finally {
        setLoading(false);
      }
    };

    loadFieldTypes();
  }, []);

  const toggleDay = (dayId: number) => {
    setSelectedDays((prev) =>
      prev.includes(dayId) ? prev.filter((day) => day !== dayId) : [...prev, dayId],
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedFieldTypeId) {
      alert('Select a field type');
      return;
    }

    if (selectedDays.length === 0) {
      alert('Select at least one day');
      return;
    }

    if (startTime >= endTime) {
      alert('Start time must be before end time');
      return;
    }

    if (!pricePerSlot || Number(pricePerSlot) <= 0) {
      alert('Price per slot must be greater than 0');
      return;
    }

    setSubmitting(true);
    try {
      await pricingRuleService.createBulkPricingRules({
        field_type_id: Number(selectedFieldTypeId),
        day_of_week: selectedDays,
        start_time: startTime,
        end_time: endTime,
        price_per_slot: Number(pricePerSlot),
      });

      onSuccess();
    } catch (error) {
      console.error(error);
      alert('Failed to create pricing rule');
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
    <div className="bg-white rounded-2xl shadow-lg border border-stone-200 overflow-hidden mb-8">
      <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
        <h2 className="text-xl font-bold text-stone-900">Add Pricing Rule</h2>
        <button
          onClick={onClose}
          className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-200 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Field Type</label>
          <select
            required
            value={selectedFieldTypeId}
            onChange={(event) => setSelectedFieldTypeId(Number(event.target.value))}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
          >
            <option value="">Select field type</option>
            {fieldTypes.map((fieldType) => (
              <option key={fieldType.id} value={fieldType.id}>
                {fieldType.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Days of Week</label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const isSelected = selectedDays.includes(day.id);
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

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">Start Time</label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1">End Time</label>
            <input
              type="time"
              required
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Price per Slot</label>
          <input
            type="number"
            required
            min={1}
            step={1}
            value={pricePerSlot}
            onChange={(event) => setPricePerSlot(event.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            placeholder="e.g. 60"
          />
        </div>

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
              'Save Pricing Rule'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
