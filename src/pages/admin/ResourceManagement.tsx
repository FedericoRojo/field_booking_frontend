import { useState, useEffect } from "react";
import { FieldType, Field, FieldTypeDurationPrice, PricingRule } from "../../models";
import { Settings, Plus, Edit2, Trash2, DollarSign } from "lucide-react";
import { fieldService } from "../../services/fieldService";
import { pricingRuleService } from "../../services/pricingRuleService";
import PricingRuleForm from "../../components/admin/PricingRuleForm";
import { useConfirm } from "../../contexts/ConfirmContext";

const DAY_LABELS: Record<number, string> = {
  1: "Lun",
  2: "Mar",
  3: "Mié",
  4: "Jue",
  5: "Vie",
  6: "Sáb",
  7: "Dom",
};

export default function ResourceManagement() {
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [durationPrices, setDurationPrices] = useState<FieldTypeDurationPrice[]>([]);
  const [fields, setFields] = useState<(Field & { fieldType: FieldType })[]>(
    [],
  );
  const [pricingRules, setPricingRules] = useState<
    (PricingRule & { fieldType: FieldType })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFieldTypeModal, setShowFieldTypeModal] = useState(false);
  const [showDurationPriceModal, setShowDurationPriceModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [showPricingForm, setShowPricingForm] = useState(false);
  const [editingPricingRule, setEditingPricingRule] = useState<PricingRule | null>(null);
  const [editingFieldTypeId, setEditingFieldTypeId] = useState<number | null>(null);
  const [editingDurationPriceId, setEditingDurationPriceId] = useState<number | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
  const [fieldTypeForm, setFieldTypeForm] = useState({
    name: "",
  });
  const [durationPriceForm, setDurationPriceForm] = useState({
    field_type_id: "",
    slot_duration_minutes: "",
    price_per_slot: "",
  });
  const [fieldForm, setFieldForm] = useState({
    name: "",
    field_type_id: "",
  });

  const confirm = useConfirm();

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [types, durationRows, flds, rules] = await Promise.all([
        fieldService.getFieldTypes(),
        fieldService.getFieldTypeDurationPrices(),
        fieldService.getFields(),
        pricingRuleService.getPricingRules(),
      ]);
      setFieldTypes(types);
      setDurationPrices(durationRows);
      setFields(flds);
      setPricingRules(rules);
    } catch (err: any) {
      setError(err?.message || "Error al cargar recursos");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFieldType = async () => {
    const name = fieldTypeForm.name.trim();

    if (!name) {
      setError("El nombre del tipo de cancha es requerido");
      return;
    }

    try {
      setError("");
      if (editingFieldTypeId) {
        await fieldService.updateFieldType(editingFieldTypeId, {
          name,
        });
      } else {
        await fieldService.createFieldType({
          name,
        });
      }
      setShowFieldTypeModal(false);
      setEditingFieldTypeId(null);
      setFieldTypeForm({ name: "" });
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Error al guardar el tipo de cancha");
    }
  };

  const handleCreateDurationPrice = async () => {
    const field_type_id = Number(durationPriceForm.field_type_id);
    const slot_duration_minutes = Number(durationPriceForm.slot_duration_minutes);
    const price_per_slot = Number(durationPriceForm.price_per_slot);

    if (Number.isNaN(field_type_id) || field_type_id <= 0) {
      setError('Selecciona un tipo de cancha');
      return;
    }

    if (Number.isNaN(slot_duration_minutes) || slot_duration_minutes <= 0) {
      setError('La duración debe ser mayor a 0');
      return;
    }

    if (Number.isNaN(price_per_slot) || price_per_slot < 0) {
      setError('El precio debe ser >= 0');
      return;
    }

    try {
      setError('');
      if (editingDurationPriceId) {
        await fieldService.updateFieldTypeDurationPrice(editingDurationPriceId, {
          field_type_id,
          slot_duration_minutes,
          price_per_slot,
        });
      } else {
        await fieldService.createFieldTypeDurationPrice({
          field_type_id,
          slot_duration_minutes,
          price_per_slot,
        });
      }

      setShowDurationPriceModal(false);
      setEditingDurationPriceId(null);
      setDurationPriceForm({ field_type_id: '', slot_duration_minutes: '', price_per_slot: '' });
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Error al guardar el precio de duración');
    }
  };

  const handleCreateField = async () => {
    const name = fieldForm.name.trim();
    if (!name) {
      setError("El nombre de la cancha es requerido");
      return;
    }

    if (fieldTypes.length === 0) {
      setError("Crea un tipo de cancha primero");
      return;
    }

    const field_type_id = Number(fieldForm.field_type_id);
    if (Number.isNaN(field_type_id)) {
      setError("El ID del tipo de cancha debe ser numérico");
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
      setError(err?.message || "Error al guardar la cancha");
    }
  };

  const openEditFieldTypeModal = (type: FieldType) => {
    setError("");
    setEditingFieldTypeId(type.id);
    setFieldTypeForm({
      name: type.name,
    });
    setShowFieldTypeModal(true);
  };

  const openCreateDurationPriceModal = (fieldTypeId?: number) => {
    setError('');
    setEditingDurationPriceId(null);
    setDurationPriceForm({
      field_type_id: fieldTypeId ? String(fieldTypeId) : '',
      slot_duration_minutes: '',
      price_per_slot: '',
    });
    setShowDurationPriceModal(true);
  };

  const openEditDurationPriceModal = (durationPrice: FieldTypeDurationPrice) => {
    setError('');
    setEditingDurationPriceId(durationPrice.id);
    setDurationPriceForm({
      field_type_id: String(durationPrice.field_type_id),
      slot_duration_minutes: String(durationPrice.slot_duration_minutes),
      price_per_slot: String(durationPrice.price_per_slot),
    });
    setShowDurationPriceModal(true);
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
    const isConfirmed = await confirm("¿Eliminar este tipo de cancha?", "Eliminar", "danger");
    if (!isConfirmed) return;

    try {
      setError("");
      await fieldService.deleteFieldType(id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Error al eliminar el tipo de cancha");
    }
  };

  const handleDeleteField = async (id: number) => {
    const isConfirmed = await confirm("¿Eliminar esta cancha?", "Eliminar", "danger");
    if (!isConfirmed) return;

    try {
      setError("");
      await fieldService.deleteField(id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Error al eliminar la cancha");
    }
  };

  const handleDeleteDurationPrice = async (id: number) => {
    const isConfirmed = await confirm('¿Eliminar este precio de duración?', 'Eliminar', 'danger');
    if (!isConfirmed) return;

    try {
      setError('');
      await fieldService.deleteFieldTypeDurationPrice(id);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Error al eliminar el precio de duración');
    }
  };

  const openCreatePricingRuleForm = () => {
    setError('');
    setEditingPricingRule(null);
    setShowPricingForm(true);
  };

  const openEditPricingRuleForm = (rule: PricingRule) => {
    setError('');
    setEditingPricingRule(rule);
    setShowPricingForm(true);
  };

  const closePricingRuleForm = () => {
    setShowPricingForm(false);
    setEditingPricingRule(null);
  };

  const handleDeletePricingRule = async (id: number) => {
    const isConfirmed = await confirm('¿Eliminar esta regla de precio?', 'Eliminar', 'danger');
    if (!isConfirmed) return;

    try {
      setError('');
      await pricingRuleService.deletePricingRule(id);
      await loadData();
      closePricingRuleForm();
    } catch (err: any) {
      setError(err?.message || 'Error al eliminar la regla de precio');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Gestión de Recursos
        </h1>
        <p className="text-stone-500 mt-2">
          Administra tipos de canchas, canchas individuales y reglas de precios.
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
                Tipos de Canchas
              </h2>
              <button
                onClick={() => {
                  setError("");
                  setEditingFieldTypeId(null);
                  setFieldTypeForm({ name: "" });
                  setShowFieldTypeModal(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Añadir Tipo
              </button>
            </div>

            <div className="divide-y divide-stone-100">
              {fieldTypes.map((type) => (
                <div
                  key={type.id}
                  className="p-6 hover:bg-stone-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-stone-900">
                      {type.name}
                    </h3>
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

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-stone-500">
                      {durationPrices
                        .filter((durationPrice) => durationPrice.field_type_id === type.id)
                        .map((durationPrice) => (
                          <button
                            key={durationPrice.id}
                            onClick={() => openEditDurationPriceModal(durationPrice)}
                            className="font-mono bg-stone-100 px-2 py-0.5 rounded text-stone-600 hover:bg-stone-200"
                          >
                            {durationPrice.slot_duration_minutes} min - ${durationPrice.price_per_slot}
                          </button>
                        ))}
                      <button
                        onClick={() => openCreateDurationPriceModal(type.id)}
                        className="text-xs font-semibold px-2 py-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      >
                        + Duración
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {fieldTypes.length === 0 && (
                <div className="p-8 text-center text-stone-500">
                  No se encontraron tipos de canchas.
                </div>
              )}
            </div>
          </div>

          {/* Fields Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-600" />
                Canchas
              </h2>
              <button
                onClick={() => {
                  setError("");
                  if (fieldTypes.length === 0) {
                    setError("Crea un tipo de cancha primero");
                    return;
                  }
                  setEditingFieldId(null);
                  setFieldForm({ name: "", field_type_id: "" });
                  setShowFieldModal(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Añadir Cancha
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
                  No se encontraron canchas.
                </div>
              )}
            </div>
          </div>

          {/* Pricing Rules Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                Reglas de Precios
              </h2>
              <button
                onClick={openCreatePricingRuleForm}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Añadir Regla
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
                        {DAY_LABELS[rule.day_of_week] ?? "Día"}
                      </span>
                      <span className="font-mono text-xs bg-stone-100 px-2 py-1 rounded text-stone-600">
                        {rule.start_time.substring(0, 5)} - {rule.end_time.substring(0, 5)}
                      </span>
                      <span className="font-bold text-emerald-600">
                        {rule.discount_percentage}% dto.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditPricingRuleForm(rule)}
                      className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePricingRule(rule.id)}
                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {pricingRules.length === 0 && (
                <div className="p-8 text-center text-stone-500">
                  No se encontraron reglas de precios.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showPricingForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
          <PricingRuleForm
            initialRule={editingPricingRule ?? undefined}
            onDelete={handleDeletePricingRule}
            onClose={closePricingRuleForm}
            onSuccess={() => {
              closePricingRuleForm();
              loadData();
            }}
          />
        </div>
      )}

      {showFieldTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
            <h3 className="text-xl font-bold text-stone-900">
              {editingFieldTypeId ? "Editar Tipo de Cancha" : "Crear Tipo de Cancha"}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Nombre</label>
                <input
                  value={fieldTypeForm.name}
                  onChange={(e) =>
                    setFieldTypeForm((prev) => ({ ...prev, name: e.target.value }))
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
                Cancelar
              </button>
              <button
                onClick={handleCreateFieldType}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                {editingFieldTypeId ? "Guardar" : "Crear"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDurationPriceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
            <h3 className="text-xl font-bold text-stone-900">
              {editingDurationPriceId ? "Editar Precio de Duración" : "Crear Precio de Duración"}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Tipo de Cancha</label>
                <select
                  value={durationPriceForm.field_type_id}
                  onChange={(e) =>
                    setDurationPriceForm((prev) => ({ ...prev, field_type_id: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                >
                  <option value="">Seleccionar tipo</option>
                  {fieldTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Duración (minutos)</label>
                <input
                  type="number"
                  value={durationPriceForm.slot_duration_minutes}
                  onChange={(e) =>
                    setDurationPriceForm((prev) => ({ ...prev, slot_duration_minutes: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Precio base</label>
                <input
                  type="number"
                  value={durationPriceForm.price_per_slot}
                  onChange={(e) =>
                    setDurationPriceForm((prev) => ({ ...prev, price_per_slot: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-between gap-2">
              {editingDurationPriceId ? (
                <button
                  onClick={() => handleDeleteDurationPrice(editingDurationPriceId)}
                  className="px-4 py-2 text-sm font-semibold text-red-700 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"
                >
                  Eliminar
                </button>
              ) : (
                <div />
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowDurationPriceModal(false);
                    setEditingDurationPriceId(null);
                  }}
                  className="px-4 py-2 text-sm font-semibold text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateDurationPrice}
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  {editingDurationPriceId ? "Guardar" : "Crear"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showFieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
            <h3 className="text-xl font-bold text-stone-900">
              {editingFieldId ? "Editar Cancha" : "Crear Cancha"}
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Nombre</label>
                <input
                  value={fieldForm.name}
                  onChange={(e) =>
                    setFieldForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Tipo de Cancha</label>
                <select
                  value={fieldForm.field_type_id}
                  onChange={(e) =>
                    setFieldForm((prev) => ({ ...prev, field_type_id: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                >
                  <option value="">Seleccionar tipo</option>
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
                Cancelar
              </button>
              <button
                onClick={handleCreateField}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                {editingFieldId ? "Guardar" : "Crear"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
