import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { AppointmentService } from '../../Core/Services/appointment.service';
import { ProfileService } from '../../Core/Services/profile.service';
import {
  AppointmentDetailDto,
  AppointmentListItemDto,
  AppointmentStatus
} from '../../models/appointment.model';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';
import { AppointmentDetailModalComponent } from './AppointmentDetailModal/appointment-detail-modal.component';

@Component({
  selector: 'app-appointment',
  templateUrl: './appointment.component.html',
  styleUrls: ['./appointment.component.scss'],
  standalone: false
})
export class AppointmentComponent implements OnInit {
  @ViewChild(AppointmentDetailModalComponent) detailModal!: AppointmentDetailModalComponent;

  appointments: AppointmentListItemDto[] = [];
  currentProfileGuid: string = '';
  filterDate: string = '';
  filterStatus: number | null = null;
  StatusEnum = AppointmentStatus;

  statusOptions = [
    { label: 'همه وضعیت‌ها', value: null },
    { label: 'در انتظار تأیید', value: AppointmentStatus.Pending },
    { label: 'تأیید شده', value: AppointmentStatus.Confirmed },
    { label: 'ویزیت انجام شد', value: AppointmentStatus.Completed },
    { label: 'عدم مراجعه', value: AppointmentStatus.NoShow },
    { label: 'لغو شده توسط مطب', value: AppointmentStatus.CanceledByAdmin },
    { label: 'لغو شده توسط بیمار', value: AppointmentStatus.CanceledByPatient }
  ];

  columns: TableColumn[] = [
    { key: 'trackingCode', header: 'کد رهگیری', width: '130px' },
    { key: 'patientInfo', header: 'مشخصات بیمار', width: '180px' },
    { key: 'timeRange', header: 'زمان نوبت', width: '150px' },
    { key: 'professionTitle', header: 'خدمت / تعرفه' },
    { key: 'statusTitle', header: 'وضعیت', width: '140px' },
    { key: 'actions', header: 'مدیریت نوبت', width: '160px' }
  ];

  constructor(
    private appointmentService: AppointmentService,
    private profileService: ProfileService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadProfileAndData();
  }

  loadProfileAndData(): void {
    this.profileService.getMine().subscribe({
      next: (profile: any) => {
        if (profile?.guid) {
          this.currentProfileGuid = profile.guid;
          this.loadAppointments();
        }
      },
      error: () => this.showError('اطلاعات پروفایل دریافت نشد.')
    });
  }

  loadAppointments(): void {
    if (!this.currentProfileGuid) return;

    this.appointmentService.getByProfile(
      this.currentProfileGuid,
      this.filterDate || undefined,
      this.filterStatus !== null ? this.filterStatus : undefined
    ).subscribe({
      next: (res) => {
        this.appointments = res;
      },
      error: () => this.showError('خطا در بارگذاری فهرست نوبت‌ها.')
    });
  }

  onFilterChange(): void {
    this.loadAppointments();
  }

  clearDateFilter(): void {
    this.filterDate = '';
    this.loadAppointments();
  }

  changeStatus(item: AppointmentListItemDto, statusGKey: number, confirmMsg: string): void {
    if (!confirm(confirmMsg)) return;

    this.appointmentService.changeStatus(item.guid, { statusGKey }).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'موفق',
          detail: 'وضعیت نوبت با موفقیت به‌روزرسانی شد.'
        });
        this.loadAppointments();
      },
      error: (err) => {
        this.showError(err?.error?.message || 'خطا در تغییر وضعیت نوبت.');
      }
    });
  }

  viewDetails(item: AppointmentListItemDto): void {
    this.appointmentService.getById(item.guid).subscribe({
      next: (res: AppointmentDetailDto) => {
        this.detailModal.open(res);
      },
      error: () => this.showError('خطا در دریافت جزئیات نوبت.')
    });
  }

  toJalali(dateStr: string): string {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return new Intl.DateTimeFormat('fa-IR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).format(d);
      }
      return new Intl.DateTimeFormat('fa-IR').format(new Date(dateStr));
    } catch {
      return dateStr;
    }
  }

  showError(msg: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
  }
}
