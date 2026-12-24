export interface AppointmentSlotListItemDto {
  guid: string;
  professionId: string;
  professionTitle: string;
  slotDate: string;   // فرمت YYYY-MM-DD
  startTime: string;  // فرمت HH:mm:ss یا HH:mm
  endTime: string;
  isReserved: boolean;
  created: string;
}

export interface AppointmentSlotDetailDto extends AppointmentSlotListItemDto {
  profileGuid: string;
}

export interface SaveAppointmentSlotDto {
  professionId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
}

// در appointment-slot.model.ts
export interface CreateSlotItemDto {
  professionId: string;
  professionTitle?: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  durationMinutes: number;
}

export interface BatchCreateAppointmentSlotsDto {
  slotDate: string;
  slots: { professionId: string; startTime: string; endTime: string }[];
}


