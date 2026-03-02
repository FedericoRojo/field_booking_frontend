import {
  FieldType,
  Field,
  Availability,
  TimeSlot,
  PricingRule,
  Reservation,
  TimeSlotStatusEnum,
  ReservationStatusEnum,
  User,
} from "../models";
import * as mockData from "../data/mockData";

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory state for the mock backend
let reservations = [...mockData.mockReservations];
let timeSlots = [...mockData.mockTimeSlots];
let fieldTypes = [...mockData.mockFieldTypes];
let fields = [...mockData.mockFields];
let availabilities = [...mockData.mockAvailabilities];
let pricingRules = [...mockData.mockPricingRules];

export const apiService = {
  // --- Client View API ---

  async getFieldTypes(): Promise<FieldType[]> {
    await delay(300);
    return [...fieldTypes];
  },

  async getFieldsByType(fieldTypeId: number): Promise<Field[]> {
    await delay(300);
    return fields.filter((f) => f.field_type_id === fieldTypeId);
  },

  async getTimeSlots(
    fieldId: number,
    dateStr: string,
  ): Promise<(TimeSlot & { status: TimeSlotStatusEnum; price: number })[]> {
    await delay(400);

    // Find availabilities for this field on this date
    const fieldAvailabilities = availabilities.filter(
      (a) => a.field_id === fieldId && a.start_datetime.startsWith(dateStr),
    );
    const availabilityIds = fieldAvailabilities.map((a) => a.id);

    // Get time slots for these availabilities
    const slots = timeSlots.filter((ts) =>
      availabilityIds.includes(ts.availability_id),
    );

    // Get field type to calculate price
    const field = fields.find((f) => f.id === fieldId);
    const fieldType = fieldTypes.find((ft) => ft.id === field?.field_type_id);

    // Map to include status and price
    return slots.map((slot) => {
      // Check if booked
      const isBooked = reservations.some(
        (r) =>
          r.timeslot_id === slot.id &&
          r.status !== ReservationStatusEnum.CANCELLED,
      );
      const status = isBooked
        ? TimeSlotStatusEnum.BOOKED
        : TimeSlotStatusEnum.OPEN;

      // Calculate price
      let price = fieldType?.price_per_slot || 0;
      if (fieldType) {
        const slotTime = slot.start_datetime.split("T")[1].substring(0, 8); // HH:MM:SS
        const applicableRule = pricingRules.find(
          (pr) =>
            pr.field_type_id === fieldType.id &&
            slotTime >= pr.start_time &&
            slotTime < pr.end_time,
        );
        if (applicableRule) {
          price = applicableRule.price_per_slot;
        }
      }

      return { ...slot, status, price };
    });
  },

  async createReservation(
    userId: number,
    timeslotId: number,
  ): Promise<Reservation> {
    await delay(500);

    // Check if already booked
    const isBooked = reservations.some(
      (r) =>
        r.timeslot_id === timeslotId &&
        r.status !== ReservationStatusEnum.CANCELLED,
    );

    if (isBooked) {
      throw new Error("Time slot is already booked");
    }

    const newReservation: Reservation = {
      id: Math.max(...reservations.map((r) => r.id), 0) + 1,
      user_id: userId,
      timeslot_id: timeslotId,
      status: ReservationStatusEnum.PENDING,
      created_at: new Date().toISOString(),
    };

    reservations.push(newReservation);
    return newReservation;
  },

  async getUserReservations(
    userId: number,
  ): Promise<
    (Reservation & { timeSlot: TimeSlot; field: Field; fieldType: FieldType })[]
  > {
    await delay(400);
    const userRes = reservations.filter((r) => r.user_id === userId);

    return userRes.map((res) => {
      const timeSlot = timeSlots.find((ts) => ts.id === res.timeslot_id)!;
      const availability = availabilities.find(
        (a) => a.id === timeSlot.availability_id,
      )!;
      const field = fields.find((f) => f.id === availability.field_id)!;
      const fieldType = fieldTypes.find((ft) => ft.id === field.field_type_id)!;

      return { ...res, timeSlot, field, fieldType };
    });
  },

  async cancelReservation(
    reservationId: number,
    userId: number,
  ): Promise<Reservation> {
    await delay(400);
    const index = reservations.findIndex((r) => r.id === reservationId);
    if (index === -1) throw new Error("Reservation not found");

    const res = reservations[index];
    if (res.user_id !== userId && userId !== 1) {
      // Assuming user 1 is admin for mock
      throw new Error("Unauthorized");
    }

    const updatedRes = {
      ...res,
      status: ReservationStatusEnum.CANCELLED,
      cancelled_by_user_id: userId,
      cancelled_at: new Date().toISOString(),
    };

    reservations[index] = updatedRes;
    return updatedRes;
  },

  // --- Admin View API ---

  async getAllReservations(): Promise<
    (Reservation & { timeSlot: TimeSlot; field: Field; user: User })[]
  > {
    await delay(500);
    return reservations.map((res) => {
      const timeSlot = timeSlots.find((ts) => ts.id === res.timeslot_id)!;
      const availability = availabilities.find(
        (a) => a.id === timeSlot.availability_id,
      )!;
      const field = fields.find((f) => f.id === availability.field_id)!;
      const user = mockData.mockUsers.find((u) => u.id === res.user_id)!;

      return { ...res, timeSlot, field, user };
    });
  },

  async updateReservationStatus(
    reservationId: number,
    status: ReservationStatusEnum,
  ): Promise<Reservation> {
    await delay(300);
    const index = reservations.findIndex((r) => r.id === reservationId);
    if (index === -1) throw new Error("Reservation not found");

    const updatedRes = { ...reservations[index], status };
    reservations[index] = updatedRes;
    return updatedRes;
  },

  async getAdminSchedule(dateStr: string): Promise<{
    fields: Field[];
    timeSlots: (TimeSlot & { fieldId: number; reservation?: Reservation & { user: User } })[];
  }> {
    await delay(400);
    
    // Find availabilities for this date
    const dateAvailabilities = availabilities.filter(
      (a) => a.start_datetime.startsWith(dateStr),
    );
    const availabilityIds = dateAvailabilities.map((a) => a.id);

    // Get time slots for these availabilities
    const slots = timeSlots.filter((ts) =>
      availabilityIds.includes(ts.availability_id),
    );

    // Map to include fieldId and reservation
    const mappedSlots = slots.map((slot) => {
      const availability = dateAvailabilities.find(a => a.id === slot.availability_id)!;
      const fieldId = availability.field_id;
      
      const reservation = reservations.find(
        (r) => r.timeslot_id === slot.id && r.status !== ReservationStatusEnum.CANCELLED
      );
      
      let resWithUser;
      if (reservation) {
        const user = mockData.mockUsers.find(u => u.id === reservation.user_id)!;
        resWithUser = { ...reservation, user };
      }

      return { ...slot, fieldId, reservation: resWithUser };
    });

    return {
      fields: [...fields],
      timeSlots: mappedSlots,
    };
  },

  async createFieldType(data: Omit<FieldType, "id">): Promise<FieldType> {
    await delay(400);
    const newFieldType: FieldType = {
      id: Math.max(...fieldTypes.map((ft) => ft.id), 0) + 1,
      ...data,
    };
    fieldTypes.push(newFieldType);
    return newFieldType;
  },

  async updateFieldType(
    id: number,
    data: Partial<FieldType>,
  ): Promise<FieldType> {
    await delay(400);
    const index = fieldTypes.findIndex((ft) => ft.id === id);
    if (index === -1) throw new Error("FieldType not found");

    fieldTypes[index] = { ...fieldTypes[index], ...data };
    return fieldTypes[index];
  },

  async getFields(): Promise<(Field & { fieldType: FieldType })[]> {
    await delay(300);
    return fields.map((f) => ({
      ...f,
      fieldType: fieldTypes.find((ft) => ft.id === f.field_type_id)!,
    }));
  },

  async createField(data: Omit<Field, "id">): Promise<Field> {
    await delay(400);
    const newField: Field = {
      id: Math.max(...fields.map((f) => f.id), 0) + 1,
      ...data,
    };
    fields.push(newField);
    return newField;
  },

  async updateField(id: number, data: Partial<Field>): Promise<Field> {
    await delay(400);
    const index = fields.findIndex((f) => f.id === id);
    if (index === -1) throw new Error("Field not found");

    fields[index] = { ...fields[index], ...data };
    return fields[index];
  },

  async getAvailabilities(): Promise<(Availability & { field: Field })[]> {
    await delay(300);
    return availabilities.map((a) => ({
      ...a,
      field: fields.find((f) => f.id === a.field_id)!,
    }));
  },

  async createAvailability(
    data: Omit<Availability, "id">,
  ): Promise<Availability> {
    await delay(400);
    const newAvailability: Availability = {
      id: Math.max(...availabilities.map((a) => a.id), 0) + 1,
      ...data,
    };
    availabilities.push(newAvailability);

    // Auto-generate time slots for this availability
    const field = fields.find((f) => f.id === data.field_id);
    const fieldType = fieldTypes.find((ft) => ft.id === field?.field_type_id);

    if (fieldType) {
      const start = new Date(data.start_datetime);
      const end = new Date(data.end_datetime);
      let current = new Date(start);

      while (current < end) {
        const slotEnd = new Date(
          current.getTime() + fieldType.slot_duration_minutes * 60000,
        );
        if (slotEnd <= end) {
          timeSlots.push({
            id: Math.max(...timeSlots.map((ts) => ts.id), 0) + 1,
            availability_id: newAvailability.id,
            start_datetime: current.toISOString(),
            end_datetime: slotEnd.toISOString(),
          });
        }
        current = slotEnd;
      }
    }

    return newAvailability;
  },

  async createBulkAvailabilities(data: Omit<Availability, 'id'>[]): Promise<Availability[]> {
    await delay(500);
    const newAvailabilities: Availability[] = [];
    
    for (const item of data) {
      const newAvailability: Availability = {
        id: Math.max(...availabilities.map((a) => a.id), 0) + 1,
        ...item,
      };
      availabilities.push(newAvailability);
      newAvailabilities.push(newAvailability);
    }
    
    return newAvailabilities;
  },

  async createBulkTimeSlots(data: Omit<TimeSlot, 'id'>[]): Promise<TimeSlot[]> {
    await delay(300);
    const newTimeSlots: TimeSlot[] = [];
    
    for (const item of data) {
      const newTimeSlot: TimeSlot = {
        id: Math.max(...timeSlots.map((ts) => ts.id), 0) + 1,
        ...item,
      };
      timeSlots.push(newTimeSlot);
      newTimeSlots.push(newTimeSlot);
    }
    
    return newTimeSlots;
  },

  async getPricingRules(): Promise<(PricingRule & { fieldType: FieldType })[]> {
    await delay(300);
    return pricingRules.map((pr) => ({
      ...pr,
      fieldType: fieldTypes.find((ft) => ft.id === pr.field_type_id)!,
    }));
  },

  async createPricingRule(
    data: Omit<PricingRule, "id" | "created_at">,
  ): Promise<PricingRule> {
    await delay(400);
    const newRule: PricingRule = {
      id: Math.max(...pricingRules.map((pr) => pr.id), 0) + 1,
      ...data,
      created_at: new Date().toISOString(),
    };
    pricingRules.push(newRule);
    return newRule;
  },
};
