import { FieldType, PricingRule } from '../models';
import { fieldService } from './fieldService';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

type CreatePricingRuleInput = {
  field_type_id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  price_per_slot: number;
};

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

function toTimeWithSeconds(value: string): string {
  return value.length === 5 ? `${value}:00` : value;
}

export const pricingRuleService = {
  async getPricingRules(): Promise<(PricingRule & { fieldType: FieldType })[]> {
    const [rules, fieldTypes] = await Promise.all([
      authorizedFetch('/pricing-rule', { method: 'GET' }) as Promise<PricingRule[]>,
      fieldService.getFieldTypes(),
    ]);

    const fieldTypeById = new Map(fieldTypes.map((fieldType) => [fieldType.id, fieldType]));

    return rules
      .map((rule) => {
        const fieldType = fieldTypeById.get(rule.field_type_id);
        if (!fieldType) return null;
        return { ...rule, fieldType };
      })
      .filter((rule): rule is PricingRule & { fieldType: FieldType } => rule !== null);
  },

  async createPricingRule(data: CreatePricingRuleInput): Promise<PricingRule> {
    const created = await authorizedFetch('/pricing-rule', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        start_time: toTimeWithSeconds(data.start_time),
        end_time: toTimeWithSeconds(data.end_time),
      }),
    });

    return created as PricingRule;
  },

  async createBulkPricingRules(
    data: Omit<CreatePricingRuleInput, 'day_of_week'> & { day_of_week: number[] },
  ): Promise<PricingRule[]> {
    const created: PricingRule[] = [];

    for (const dayOfWeek of data.day_of_week) {
      const item = await this.createPricingRule({ ...data, day_of_week: dayOfWeek });
      created.push(item);
    }

    return created;
  },
};
