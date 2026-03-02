import { Field, FieldType } from '../models';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type CreateFieldTypeInput = {
  name: string;
  price_per_slot: number;
  slot_duration_minutes: number;
};

type CreateFieldInput = {
  name: string;
  field_type_id: number;
};

type UpdateFieldTypeInput = Partial<CreateFieldTypeInput>;
type UpdateFieldInput = Partial<CreateFieldInput>;

function getAuthToken(): string {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    throw new Error('Missing auth token. Please log in again.');
  }
  return token.replace(/^Bearer\s+/i, '');
}

async function authorizedFetch(path: string, init: RequestInit = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || payload?.message || 'Request failed';
    throw new Error(message);
  }

  return payload;
}

export const fieldService = {
  async getFieldTypes(): Promise<FieldType[]> {
    const data = await authorizedFetch('/field-type', { method: 'GET' });
    return data as FieldType[];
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

  async deleteFieldType(id: number): Promise<void> {
    await authorizedFetch(`/field-type/${id}`, {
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
