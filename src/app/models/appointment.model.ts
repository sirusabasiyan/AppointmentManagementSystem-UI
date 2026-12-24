export interface AppointmentListItemDto {
  guid: string;
  trackingCode: string;
  patientName: string;
  patientMobile: string;
  professionTitle: string;
  appointmentDate: string; // YYYY-MM-DD
  startTime: string;       // HH:mm یا HH:mm:ss
  endTime: string;
  fee: number;
  statusTitle: string;
  statusGKey: number;
  created: string;
}

export interface AppointmentDetailDto extends AppointmentListItemDto {
  profileGuid: string;
  patientUserId: string;
  professionId: string;
  slotId: string;
  patientNote?: string;
  adminNote?: string;
}

export interface ChangeAppointmentStatusDto {
  statusGKey: number;
  note?: string;
}

// کدهای ثابت وضعیت جهت خوانایی و رنگ‌بندی در UI
export const AppointmentStatus = {
  Pending: 101,    // در انتظار تایید
  Confirmed: 102,  // تایید شده
  Rejected: 103,   // رد شده توسط پزشک
  CanceledByPatient: 104, // لغو توسط بیمار
  CanceledByAdmin: 105,   // لغو توسط پزشک/منشی
  Completed: 106,  // ویزیت انجام شد
  NoShow: 107      // عدم مراجعه بیمار
};
