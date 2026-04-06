import { Field, Reservation, User } from './index';

type DashboardUser = Pick<User, 'id' | 'name' | 'phone' | 'email'>;

export type ScheduleSlot = {
  id: number;
  start_datetime: string;
  end_datetime: string;
  fieldId: number;
  reservation?: Reservation & { user: DashboardUser };
};

export type AdminScheduleResponse = {
  fields: Field[];
  timeSlots: ScheduleSlot[];
};

export type ScheduleData = AdminScheduleResponse;
