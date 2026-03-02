import {
  RoleEnum,
  TimeSlotStatusEnum,
  ReservationStatusEnum,
  PaymentStatusEnum,
  Role,
  User,
  PricingRule,
  FieldType,
  Field,
  Availability,
  TimeSlot,
  Reservation,
  PaymentMethod,
  Payment,
} from "../models";

const today = new Date();
const todayStr = today.toISOString().split("T")[0];
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = tomorrow.toISOString().split("T")[0];

export const mockRoles: Role[] = [
  { id: 1, name: RoleEnum.BASIC },
  { id: 2, name: RoleEnum.EMPLOYEE },
  { id: 3, name: RoleEnum.ADMIN },
];

export const mockUsers: User[] = [
  {
    id: 1,
    role_id: 3,
    name: "Admin User",
    email: "admin@sportsbooking.com",
    is_reliable: true,
    created_at: "2023-01-01T10:00:00Z",
  },
  {
    id: 2,
    role_id: 2,
    name: "Staff Member",
    email: "staff@sportsbooking.com",
    is_reliable: true,
    created_at: "2023-01-15T10:00:00Z",
  },
  {
    id: 3,
    role_id: 1,
    name: "John Doe",
    phone: "+1234567890",
    email: "john@example.com",
    is_reliable: true,
    created_at: "2023-05-20T14:30:00Z",
  },
  {
    id: 4,
    role_id: 1,
    name: "Jane Smith",
    phone: "+0987654321",
    email: "jane@example.com",
    is_reliable: true,
    created_at: "2023-06-10T09:15:00Z",
  },
];

export const mockFieldTypes: FieldType[] = [
  {
    id: 1,
    name: "F5 Football",
    price_per_slot: 50,
    slot_duration_minutes: 60,
  },
  {
    id: 2,
    name: "Padel",
    price_per_slot: 30,
    slot_duration_minutes: 90,
  },
];

export const mockFields: Field[] = [
  { id: 1, name: "F5 Pitch A", field_type_id: 1 },
  { id: 2, name: "F5 Pitch B", field_type_id: 1 },
  { id: 3, name: "Padel Court 1", field_type_id: 2 },
  { id: 4, name: "Padel Court 2", field_type_id: 2 },
];

export const mockPricingRules: PricingRule[] = [
  {
    id: 1,
    field_type_id: 1,
    start_time: "18:00:00",
    end_time: "23:00:00",
    price_per_slot: 70,
    created_at: "2023-01-01T10:00:00Z",
  },
  {
    id: 2,
    field_type_id: 2,
    start_time: "18:00:00",
    end_time: "23:00:00",
    price_per_slot: 45,
    created_at: "2023-01-01T10:00:00Z",
  },
];

export const mockAvailabilities: Availability[] = [
  {
    id: 1,
    field_id: 1,
    employee_id: 2,
    start_datetime: `${todayStr}T08:00:00Z`,
    end_datetime: `${todayStr}T23:00:00Z`,
  },
  {
    id: 2,
    field_id: 3,
    employee_id: 2,
    start_datetime: `${todayStr}T08:00:00Z`,
    end_datetime: `${todayStr}T23:00:00Z`,
  },
  {
    id: 3,
    field_id: 1,
    employee_id: 2,
    start_datetime: `${tomorrowStr}T08:00:00Z`,
    end_datetime: `${tomorrowStr}T23:00:00Z`,
  },
];

// Helper to generate time slots
const generateTimeSlots = () => {
  const slots: TimeSlot[] = [];
  let slotId = 1;

  // F5 Pitch A (Field 1) - Today (Availability 1)
  // 60 min slots from 08:00 to 23:00
  for (let hour = 8; hour < 23; hour++) {
    const startHour = hour.toString().padStart(2, "0");
    const endHour = (hour + 1).toString().padStart(2, "0");
    slots.push({
      id: slotId++,
      availability_id: 1,
      start_datetime: `${todayStr}T${startHour}:00:00Z`,
      end_datetime: `${todayStr}T${endHour}:00:00Z`,
    });
  }

  // Padel Court 1 (Field 3) - Today (Availability 2)
  // 90 min slots from 08:00 to 23:00
  let currentHour = 8;
  let currentMinute = 0;
  while (currentHour < 21 || (currentHour === 21 && currentMinute === 30)) {
    const startHour = currentHour.toString().padStart(2, "0");
    const startMin = currentMinute.toString().padStart(2, "0");

    let endHourNum = currentHour + 1;
    let endMinNum = currentMinute + 30;
    if (endMinNum >= 60) {
      endHourNum += 1;
      endMinNum -= 60;
    }
    const endHour = endHourNum.toString().padStart(2, "0");
    const endMin = endMinNum.toString().padStart(2, "0");

    slots.push({
      id: slotId++,
      availability_id: 2,
      start_datetime: `${todayStr}T${startHour}:${startMin}:00Z`,
      end_datetime: `${todayStr}T${endHour}:${endMin}:00Z`,
    });

    currentHour = endHourNum;
    currentMinute = endMinNum;
  }

  return slots;
};

export const mockTimeSlots: TimeSlot[] = generateTimeSlots();

export const mockReservations: Reservation[] = [
  {
    id: 1,
    user_id: 3,
    timeslot_id: 3, // 10:00 - 11:00 F5
    status: ReservationStatusEnum.CONFIRMED,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 2,
    user_id: 4,
    timeslot_id: 12, // 19:00 - 20:00 F5 (Peak)
    status: ReservationStatusEnum.PENDING,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 3,
    user_id: 3,
    timeslot_id: 18, // 11:00 - 12:30 Padel
    status: ReservationStatusEnum.CONFIRMED,
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const mockPaymentMethods: PaymentMethod[] = [
  { id: 1, name: "CREDIT_CARD", display_name: "Credit Card", enabled: true },
  { id: 2, name: "CASH", display_name: "Cash at Venue", enabled: true },
];

export const mockPayments: Payment[] = [
  {
    id: 1,
    reservation_id: 1,
    amount: 50,
    paid_at: new Date(Date.now() - 86000000).toISOString(),
    method_id: 1,
    status: PaymentStatusEnum.PAID,
    external_reference: "txn_12345",
  },
];
