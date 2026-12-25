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


export interface AppointmentSlotDto {
  guid: string;
  professionId: string;
  professionTitle: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  isReserved: boolean;
  statusGKey?: number;   // کد وضعیت (مثلاً 101 یا 102)
  statusTitle?: string;  // عنوان وضعیت (مثلاً "تایید شده")
  created: string;
}


export interface BookAppointmentDto {
  appointmentSlotId: string;
  patientNote?: string | null;
}


export interface BookAppointmentResult {
  id: string;
  message: string;
}
