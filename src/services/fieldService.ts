import { Field, FieldType, FieldTypeDurationPrice } from '../models';
import { authorizedFetch } from './authFetch';

type CreateFieldTypeInput = {
  name: string;
};

type CreateFieldTypeDurationPriceInput = {
  field_type_id: number;
  slot_duration_minutes: number;
  price_per_slot: number;
};

type CreateFieldInput = {
  name: string;
  field_type_id: number;
};

type UpdateFieldTypeInput = Partial<CreateFieldTypeInput>;
type UpdateFieldInput = Partial<CreateFieldInput>;
type UpdateFieldTypeDurationPriceInput = Partial<CreateFieldTypeDurationPriceInput>;

export const fieldService = {
  async getFieldTypes(): Promise<FieldType[]> {
    const data = await authorizedFetch('/field-type', { method: 'GET' });
    return data as FieldType[];
  },

  async getFieldTypeDurationPrices(fieldTypeId?: number): Promise<FieldTypeDurationPrice[]> {
    const query = fieldTypeId ? `?${new URLSearchParams({ field_type_id: String(fieldTypeId) }).toString()}` : '';
    const data = await authorizedFetch(`/field-type-duration-price${query}`, { method: 'GET' });
    return data as FieldTypeDurationPrice[];
  },

  async getFields(): Promise<(Field & { fieldType: FieldType })[]> {
    const [fieldTypes, fields] = await Promise.all([
      this.getFieldTypes(),
      authorizedFetch('/field', { method: 'GET' }),
    ]);

    const fieldTypeById = new Map(fieldTypes.map((type) => [type.id, type]));

    return (fields as Field[])
      .map((field) => {
        const fieldType = fieldTypeById.get(field.field_type_id);
        if (!fieldType) return null;
        return { ...field, fieldType };
      })
      .filter((field): field is Field & { fieldType: FieldType } => field !== null);
  },

  async createFieldType(data: CreateFieldTypeInput): Promise<FieldType> {
    const created = await authorizedFetch('/field-type', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return created as FieldType;
  },

  async createFieldTypeDurationPrice(data: CreateFieldTypeDurationPriceInput): Promise<FieldTypeDurationPrice> {
    const created = await authorizedFetch('/field-type-duration-price', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return created as FieldTypeDurationPrice;
  },

  async createField(data: CreateFieldInput): Promise<Field> {
    const created = await authorizedFetch('/field', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return created as Field;
  },

  async updateFieldType(id: number, data: UpdateFieldTypeInput): Promise<FieldType> {
    const updated = await authorizedFetch(`/field-type/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return updated as FieldType;
  },

  async updateFieldTypeDurationPrice(id: number, data: UpdateFieldTypeDurationPriceInput): Promise<FieldTypeDurationPrice> {
    const updated = await authorizedFetch(`/field-type-duration-price/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return updated as FieldTypeDurationPrice;
  },

  async deleteFieldType(id: number): Promise<void> {
    await authorizedFetch(`/field-type/${id}`, {
      method: 'DELETE',
    });
  },

  async deleteFieldTypeDurationPrice(id: number): Promise<void> {
    await authorizedFetch(`/field-type-duration-price/${id}`, {
      method: 'DELETE',
    });
  },

  async updateField(id: number, data: UpdateFieldInput): Promise<Field> {
    const updated = await authorizedFetch(`/field/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return updated as Field;
  },

  async deleteField(id: number): Promise<void> {
    await authorizedFetch(`/field/${id}`, {
      method: 'DELETE',
    });
  },
};
