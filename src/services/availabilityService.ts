import { Availability, Field, FieldType } from '../models';
import { fieldService } from './fieldService';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type CreateAvailabilityInput = {
  field_id: number;
  start_datetime: string;
  end_datetime: string;
};

type UpdateAvailabilityInput = Partial<CreateAvailabilityInput>;

function toUtcIso(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid datetime value');
  }
  return parsed.toISOString();
}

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

export const availabilityService = {
  async getAvailabilities(): Promise<(Availability & { field: Field & { fieldType: FieldType } })[]> {
    const [availabilities, fields] = await Promise.all([
      authorizedFetch('/availability', { method: 'GET' }),
      fieldService.getFields(),
    ]);

    const fieldById = new Map(fields.map((field) => [field.id, field]));

    return (availabilities as Availability[])
      .map((availability) => {
        const field = fieldById.get(availability.field_id);
        if (!field) return null;
        return { ...availability, field };
      })
      .filter((availability): availability is NonNullable<typeof availability> => availability !== null);
  },

  async createAvailability(data: CreateAvailabilityInput): Promise<Availability> {
    const payload = {
      ...data,
      start_datetime: toUtcIso(data.start_datetime),
      end_datetime: toUtcIso(data.end_datetime),
    };

    const created = await authorizedFetch('/availability', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    return created as Availability;
  },

  async createBulkAvailabilities(data: CreateAvailabilityInput[]): Promise<Availability[]> {
    const created: Availability[] = [];

    for (const item of data) {
      const result = await this.createAvailability(item);
      created.push(result);
    }

    return created;
  },

  async updateAvailability(id: number, data: UpdateAvailabilityInput): Promise<Availability> {
    const payload = {
      ...data,
      ...(data.start_datetime ? { start_datetime: toUtcIso(data.start_datetime) } : {}),
      ...(data.end_datetime ? { end_datetime: toUtcIso(data.end_datetime) } : {}),
    };

    const updated = await authorizedFetch(`/availability/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    return updated as Availability;
  },

  async deleteAvailability(id: number): Promise<void> {
    await authorizedFetch(`/availability/${id}`, {
      method: 'DELETE',
    });
  },
};
