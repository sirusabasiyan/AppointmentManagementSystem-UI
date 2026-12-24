import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { AppointmentSlotService } from '../../Core/Services/appointment-slot.service';
import { ProfileService } from '../../Core/Services/profile.service';
import { ProfessionService } from '../../Core/Services/profession.service';
import { AppointmentSlotListItemDto } from '../../models/appointment-slot.model';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';
import { AppointmentSlotFormComponent } from './AppointmentSlotForm/appointment-slot-form.component';

@Component({
  selector: 'app-appointment-slot',
  templateUrl: './appointment-slot.component.html',
  styleUrls: ['./appointment-slot.component.scss'],
  standalone: false
})
export class AppointmentSlotComponent implements OnInit {
  @ViewChild(AppointmentSlotFormComponent) formComponent!: AppointmentSlotFormComponent;

  slots: AppointmentSlotListItemDto[] = [];
  professionOptions: any[] = [];
  currentProfileGuid: string = '';

  filterDate: string = '';

  columns: TableColumn[] = [
    { key: 'slotDate', header: 'تاریخ نوبت', width: '130px' },
    { key: 'timeRange', header: 'بازه ساعت حضور', width: '180px' },
    { key: 'professionTitle', header: 'خدمت / ویزیت' },
    { key: 'isReserved', header: 'وضعیت رزرو', width: '140px' },
    { key: 'actions', header: 'عملیات', width: '100px' }
  ];

  constructor(
    private slotService: AppointmentSlotService,
    private profileService: ProfileService,
    private professionService: ProfessionService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadProfileAndData();
  }

  loadProfileAndData(): void {
    this.profileService.getMine().subscribe({
      next: (profile: any) => {
        if (profile && profile.guid) {
          this.currentProfileGuid = profile.guid;
          this.loadProfessions();
          this.loadSlots();
        }
      },
      error: () => {
        this.showError('اطلاعات پروفایل دریافت نشد.');
      }
    });
  }

  loadProfessions(): void {
    this.professionService.getAll(this.currentProfileGuid, true, 1, 100).subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : (res?.items ?? res?.data ?? []);
        this.professionOptions = [...list];
      },
      error: (err) => console.error('خطا در دریافت خدمات:', err)
    });
  }

  loadSlots(): void {
    if (!this.currentProfileGuid) return;
    this.slotService.getAll(this.currentProfileGuid, this.filterDate || undefined).subscribe({
      next: (res) => {
        this.slots = res;
      },
      error: () => {
        this.showError('خطا در بارگذاری لیست نوبت‌ها.');
      }
    });
  }

  onFilterDateChange(): void {
    this.loadSlots();
  }

  clearDateFilter(): void {
    this.filterDate = '';
    this.loadSlots();
  }

  openCreateModal(): void {
    this.formComponent?.openForCreate(this.filterDate);
  }

  deleteSlot(item: AppointmentSlotListItemDto): void {
    if (item.isReserved) {
      this.showError('این نوبت رزرو شده است و نمی‌توان آن را حذف کرد.');
      return;
    }

    const start = item.startTime ? item.startTime.substring(0, 5) : '';
    if (!confirm(`آیا از حذف نوبت ساعت ${start} در تاریخ ${item.slotDate} اطمینان دارید؟`)) return;

    this.slotService.delete(this.currentProfileGuid, item.guid).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'نوبت با موفقیت حذف شد.' });
        this.loadSlots();
      },
      error: (err) => {
        this.showError(err?.error?.message || 'خطا در حذف نوبت.');
      }
    });
  }

  onFormSaved(): void {
    this.messageService.add({
      severity: 'success',
      summary: 'موفقیت‌آمیز',
      detail: 'تمامی نوبت‌های روز با موفقیت ثبت شدند.'
    });
    this.loadSlots();
  }

  showError(msg: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
  }

  // تبدیل تاریخ میلادی دریافتی از سرور به نمایش شمسی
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

}
