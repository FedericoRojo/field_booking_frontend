import { authorizedFetch } from './authFetch';

export interface DailyMetrics {
  total_reservations_played: number;
  total_collected: number;
  collection_by_method: {
    cash: number;
    online: number;
  };
}

export const metricsService = {
  async getMetrics(startDateUtc: string, endDateUtc: string): Promise<DailyMetrics> {
    return authorizedFetch(
      `/metrics?startDate=${encodeURIComponent(startDateUtc)}&endDate=${encodeURIComponent(endDateUtc)}`,
      {
        method: 'GET',
      }
    ) as Promise<DailyMetrics>;
  },
};
