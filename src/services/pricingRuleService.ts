import { FieldType, PricingRule } from '../models';
import { fieldService } from './fieldService';
import { authorizedFetch } from './authFetch';
import {
  convertLocalRuleWindowToUtc,
  convertUtcRuleWindowToLocal,
  toTimeWithSeconds,
} from '../utils/dateFunctions.ts';

type CreatePricingRuleInput = {
  field_type_id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  discount_percentage: number;
};

type UpdatePricingRuleInput = Partial<CreatePricingRuleInput>;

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

        const localRuleWindow = convertUtcRuleWindowToLocal({
          day_of_week: rule.day_of_week,
          start_time: rule.start_time,
          end_time: rule.end_time,
        });

        return {
          ...rule,
          day_of_week: localRuleWindow.day_of_week,
          start_time: localRuleWindow.start_time,
          end_time: localRuleWindow.end_time,
          fieldType,
        };
      })
      .filter((rule): rule is PricingRule & { fieldType: FieldType } => rule !== null);
  },

  async createPricingRule(data: CreatePricingRuleInput): Promise<PricingRule> {
    const utcRuleWindow = convertLocalRuleWindowToUtc({
      day_of_week: data.day_of_week,
      start_time: data.start_time,
      end_time: data.end_time,
    });

    const created = await authorizedFetch('/pricing-rule', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        day_of_week: utcRuleWindow.day_of_week,
        start_time: utcRuleWindow.start_time,
        end_time: utcRuleWindow.end_time,
      }),
    });

    const createdRule = created as PricingRule;
    const localRuleWindow = convertUtcRuleWindowToLocal({
      day_of_week: createdRule.day_of_week,
      start_time: createdRule.start_time,
      end_time: createdRule.end_time,
    });

    return {
      ...createdRule,
      day_of_week: localRuleWindow.day_of_week,
      start_time: localRuleWindow.start_time,
      end_time: localRuleWindow.end_time,
    };
  },

  async updatePricingRule(id: number, data: UpdatePricingRuleInput): Promise<PricingRule> {
    let payload: UpdatePricingRuleInput = {
      ...data,
      ...(data.start_time ? { start_time: toTimeWithSeconds(data.start_time) } : {}),
      ...(data.end_time ? { end_time: toTimeWithSeconds(data.end_time) } : {}),
    };

    if (
      data.day_of_week !== undefined &&
      data.start_time !== undefined &&
      data.end_time !== undefined
    ) {
      const utcRuleWindow = convertLocalRuleWindowToUtc({
        day_of_week: data.day_of_week,
        start_time: data.start_time,
        end_time: data.end_time,
      });

      payload = {
        ...payload,
        day_of_week: utcRuleWindow.day_of_week,
        start_time: utcRuleWindow.start_time,
        end_time: utcRuleWindow.end_time,
      };
    }

    const updated = await authorizedFetch(`/pricing-rule/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    const updatedRule = updated as PricingRule;
    const localRuleWindow = convertUtcRuleWindowToLocal({
      day_of_week: updatedRule.day_of_week,
      start_time: updatedRule.start_time,
      end_time: updatedRule.end_time,
    });

    return {
      ...updatedRule,
      day_of_week: localRuleWindow.day_of_week,
      start_time: localRuleWindow.start_time,
      end_time: localRuleWindow.end_time,
    };
  },

  async deletePricingRule(id: number): Promise<void> {
    await authorizedFetch(`/pricing-rule/${id}`, {
      method: 'DELETE',
    });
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
