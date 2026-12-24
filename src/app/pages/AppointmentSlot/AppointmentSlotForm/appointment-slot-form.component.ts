import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AppointmentSlotService } from 'src/app/Core/Services/appointment-slot.service';
import { CreateSlotItemDto } from 'src/app/models/appointment-slot.model';

@Component({
  selector: 'app-appointment-slot-form',
  templateUrl: './appointment-slot-form.component.html',
  styleUrls: ['./appointment-slot-form.component.scss'],
  standalone: false
})
export class AppointmentSlotFormComponent {
  @Input() profileGuid!: string;
  @Input() professionOptions: any[] = [];
  @Input() modalId = 'appointmentSlotModal';

  @Output() saved = new EventEmitter<void>();
  @Output() operationError = new EventEmitter<string>();

  get closeBtnId(): string {
    return this.modalId + '_closeBtn';
  }

  // تاریخ با فرمت استاندارد yyyy-MM-dd که مستقیماً توسط دیت‌پیکر آپدیت می‌شود
  slotDate: string = this.getTodayIso();
  startWorkTime: string = '09:00';
  nextAvailableTime: string = '09:00';

  draftSlots: CreateSlotItemDto[] = [];
  isSubmitting = false;

  constructor(private slotService: AppointmentSlotService) {}

  private getTodayIso(): string {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  openForCreate(initialDate?: string): void {
    this.draftSlots = [];
    this.slotDate = initialDate || this.getTodayIso();
    this.startWorkTime = '09:00';
    this.nextAvailableTime = '09:00';
  }

  onStartWorkTimeChange(): void {
    if (this.draftSlots.length === 0) {
      this.nextAvailableTime = this.startWorkTime;
    } else {
      this.recalculateDraftTimes();
    }
  }

  addProfessionSlot(prof: any): void {
    const duration = prof.durationMinutes || 30;
    const startTime = this.nextAvailableTime;
    const endTime = this.addMinutesToTime(startTime, duration);

    this.draftSlots.push({
      professionId: prof.guid,
      professionTitle: prof.title,
      durationMinutes: duration,
      startTime: startTime,
      endTime: endTime
    });

    this.nextAvailableTime = endTime;
  }

  removeDraftSlot(index: number): void {
    this.draftSlots.splice(index, 1);
    this.recalculateDraftTimes();
  }

  private recalculateDraftTimes(): void {
    let current = this.startWorkTime;
    for (const slot of this.draftSlots) {
      slot.startTime = current;
      slot.endTime = this.addMinutesToTime(current, slot.durationMinutes);
      current = slot.endTime;
    }
    this.nextAvailableTime = current;
  }

  private addMinutesToTime(time: string, minutesToAdd: number): string {
    const [h, m] = time.split(':').map(Number);
    const totalMinutes = h * 60 + m + minutesToAdd;
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = totalMinutes % 60;
    return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
  }

  submitBatch(): void {
    console.log('Sending Payload with slotDate:', this.slotDate);

    if (this.draftSlots.length === 0) {
      this.operationError.emit('حداقل یک نوبت باید با کلیک روی خدمات انتخاب شود.');
      return;
    }

    if (!this.profileGuid) {
      this.operationError.emit('شناسه پروفایل یافت نشد.');
      return;
    }

    this.isSubmitting = true;

    const payload = {
      slotDate: this.slotDate,
      slots: this.draftSlots.map(s => ({
        professionId: s.professionId,
        startTime: `${s.startTime}:00`,
        endTime: `${s.endTime}:00`
      }))
    };

    this.slotService.createBatch(this.profileGuid, payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.closeModal();
        this.saved.emit();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.operationError.emit(
          err?.error?.message || 'خطا در ثبت نوبت‌ها (احتمالاً با نوبت‌های قبلی این تاریخ تداخل دارند).'
        );
      }
    });
  }

  private closeModal(): void {
    const btn = document.getElementById(this.closeBtnId);
    if (btn) btn.click();
  }
}
