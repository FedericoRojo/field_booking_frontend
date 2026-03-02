import { useState, useEffect } from "react";
import { FieldType, Field, PricingRule } from "../../models";
import { Settings, Plus, Edit2, Trash2, DollarSign } from "lucide-react";
import { fieldService } from "../../services/fieldService";
import { pricingRuleService } from "../../services/pricingRuleService";
import PricingRuleForm from "../../components/admin/PricingRuleForm";

const DAY_LABELS: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};

export default function ResourceManagement() {
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [fields, setFields] = useState<(Field & { fieldType: FieldType })[]>(
    [],
  );
  const [pricingRules, setPricingRules] = useState<
    (PricingRule & { fieldType: FieldType })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFieldTypeModal, setShowFieldTypeModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [showPricingForm, setShowPricingForm] = useState(false);
  const [editingFieldTypeId, setEditingFieldTypeId] = useState<number | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
  const [fieldTypeForm, setFieldTypeForm] = useState({
    name: "",
    price_per_slot: "",
    slot_duration_minutes: "",
  });
  const [fieldForm, setFieldForm] = useState({
    name: "",
    field_type_id: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [types, flds, rules] = await Promise.all([
        fieldService.getFieldTypes(),
        fieldService.getFields(),
        pricingRuleService.getPricingRules(),
      ]);
      setFieldTypes(types);
      setFields(flds);
      setPricingRules(rules);
    } catch (err: any) {
      setError(err?.message || "Failed to load resources");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFieldType = async () => {
    const name = fieldTypeForm.name.trim();
    const price_per_slot = Number(fieldTypeForm.price_per_slot);
    const slot_duration_minutes = Number(fieldTypeForm.slot_duration_minutes);

    if (!name) {
      setError("Field type name is required");
      return;
    }

    if (Number.isNaN(price_per_slot) || Number.isNaN(slot_duration_minutes)) {
      setError("Price and slot duration must be numbers");
      return;
    }

    try {
      setError("");
      if (editingFieldTypeId) {
        await fieldService.updateFieldType(editingFieldTypeId, {
          name,
          price_per_slot,
          slot_duration_minutes,
        });
      } else {
        await fieldService.createFieldType({
          name,
          price_per_slot,
          slot_duration_minutes,
        });
      }
      setShowFieldTypeModal(false);
      setEditingFieldTypeId(null);
      setFieldTypeForm({ name: "", price_per_slot: "", slot_duration_minutes: "" });
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to save field type");
    }
  };

  const handleCreateField = async () => {
    const name = fieldForm.name.trim();
    if (!name) {
      setError("Field name is required");
      return;
    }

    if (fieldTypes.length === 0) {
      setError("Create a field type first");
      return;
    }

    const field_type_id = Number(fieldForm.field_type_id);
    if (Number.isNaN(field_type_id)) {
      setError("Field type ID must be a number");
      return;
    }

    try {
      setError("");
      if (editingFieldId) {
        await fieldService.updateField(editingFieldId, { name, field_type_id });
      } else {
        await fieldService.createField({ name, field_type_id });
      }
      setShowFieldModal(false);
      setEditingFieldId(null);
      setFieldForm({ name: "", field_type_id: "" });
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to save field");
    }
  };

  const openEditFieldTypeModal = (type: FieldType) => {
    setError("");
    setEditingFieldTypeId(type.id);
    setFieldTypeForm({
      name: type.name,
      price_per_slot: String(type.price_per_slot),
      slot_duration_minutes: String(type.slot_duration_minutes),
    });
    setShowFieldTypeModal(true);
  };

  const openEditFieldModal = (field: Field & { fieldType: FieldType }) => {
    setError("");
    setEditingFieldId(field.id);
    setFieldForm({
      name: field.name,
      field_type_id: String(field.field_type_id),
    });
    setShowFieldModal(true);
  };

  const handleDeleteFieldType = async (id: number) => {
    if (!window.confirm("Delete this field type?")) return;

    try {
      setError("");
      await fieldService.deleteFieldType(id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to delete field type");
    }
  };

  const handleDeleteField = async (id: number) => {
    if (!window.confirm("Delete this field?")) return;

    try {
      setError("");
      await fieldService.deleteField(id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to delete field");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Resource Management
        </h1>
        <p className="text-stone-500 mt-2">
          Manage field types, individual fields, and pricing rules.
        </p>
        {error && (
          <div className="mt-4 bg-red-50 text-red-700 p-3 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Field Types Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-600" />
                Field Types
              </h2>
              <button
                onClick={() => {
                  setError("");
                  setEditingFieldTypeId(null);
                  setFieldTypeForm({
                    name: "",
                    price_per_slot: "",
                    slot_duration_minutes: "",
                  });
                  setShowFieldTypeModal(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Type
              </button>
            </div>

            <div className="divide-y divide-stone-100">
              {fieldTypes.map((type) => (
                <div
                  key={type.id}
                  className="p-6 flex items-center justify-between hover:bg-stone-50 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {type.name}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-stone-500">
                      <span className="font-mono bg-stone-100 px-2 py-0.5 rounded text-stone-600">
                        ${type.price_per_slot} / slot
                      </span>
                      <span className="font-mono bg-stone-100 px-2 py-0.5 rounded text-stone-600">
                        {type.slot_duration_minutes} mins
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditFieldTypeModal(type)}
                      className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteFieldType(type.id)}
                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {fieldTypes.length === 0 && (
                <div className="p-8 text-center text-stone-500">
                  No field types found.
                </div>
              )}
            </div>
          </div>

          {/* Fields Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-600" />
                Fields
              </h2>
              <button
                onClick={() => {
                  setError("");
                  if (fieldTypes.length === 0) {
                    setError("Create a field type first");
                    return;
                  }
                  setEditingFieldId(null);
                  setFieldForm({ name: "", field_type_id: "" });
                  setShowFieldModal(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Field
              </button>
            </div>

            <div className="divide-y divide-stone-100">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className="p-6 flex items-center justify-between hover:bg-stone-50 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {field.name}
                    </h3>
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        {field.fieldType.name}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditFieldModal(field)}
                      className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteField(field.id)}
                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {fields.length === 0 && (
                <div className="p-8 text-center text-stone-500">
                  No fields found.
                </div>
              )}
            </div>
          </div>

          {/* Pricing Rules Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                Pricing Rules
              </h2>
              <button
                onClick={() => setShowPricingForm(true)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Rule
              </button>
            </div>

            <div className="divide-y divide-stone-100">
              {pricingRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-6 flex items-center justify-between hover:bg-stone-50 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-bold text-stone-900">
                      {rule.fieldType.name}
                    </h3>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-1 rounded">
                        {DAY_LABELS[rule.day_of_week] ?? "Day"}
                      </span>
                      <span className="font-mono text-xs bg-stone-100 px-2 py-1 rounded text-stone-600">
                        {rule.start_time.substring(0, 5)} - {rule.end_time.substring(0, 5)}
                      </span>
                      <span className="font-bold text-emerald-600">
                        ${rule.price_per_slot}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {pricingRules.length === 0 && (
                <div className="p-8 text-center text-stone-500">
                  No pricing rules found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showPricingForm && (
        <PricingRuleForm
          onClose={() => setShowPricingForm(false)}
          onSuccess={() => {
            setShowPricingForm(false);
            loadData();
          }}
        />
      )}

      {showFieldTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
            <h3 className="text-xl font-bold text-stone-900">
              {editingFieldTypeId ? "Edit Field Type" : "Create Field Type"}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Name</label>
                <input
                  value={fieldTypeForm.name}
                  onChange={(e) =>
                    setFieldTypeForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Price per slot</label>
                <input
                  type="number"
                  value={fieldTypeForm.price_per_slot}
                  onChange={(e) =>
                    setFieldTypeForm((prev) => ({ ...prev, price_per_slot: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Slot duration (minutes)</label>
                <input
                  type="number"
                  value={fieldTypeForm.slot_duration_minutes}
                  onChange={(e) =>
                    setFieldTypeForm((prev) => ({ ...prev, slot_duration_minutes: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowFieldTypeModal(false);
                  setEditingFieldTypeId(null);
                }}
                className="px-4 py-2 text-sm font-semibold text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFieldType}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                {editingFieldTypeId ? "Save" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showFieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
            <h3 className="text-xl font-bold text-stone-900">
              {editingFieldId ? "Edit Field" : "Create Field"}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Name</label>
                <input
                  value={fieldForm.name}
                  onChange={(e) =>
                    setFieldForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Field type</label>
                <select
                  value={fieldForm.field_type_id}
                  onChange={(e) =>
                    setFieldForm((prev) => ({ ...prev, field_type_id: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                >
                  <option value="">Select type</option>
                  {fieldTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowFieldModal(false);
                  setEditingFieldId(null);
                }}
                className="px-4 py-2 text-sm font-semibold text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateField}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                {editingFieldId ? "Save" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
