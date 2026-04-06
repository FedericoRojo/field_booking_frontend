import { Availability, Field, FieldType } from '../models';
import { fieldService } from './fieldService';
import { authorizedFetch } from './authFetch';
import { toUtcIso } from '../utils/dateFunctions.ts';

type CreateAvailabilityInput = {
  field_id: number;
  start_datetime: string;
  end_datetime: string;
};

type UpdateAvailabilityInput = Partial<CreateAvailabilityInput>;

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
