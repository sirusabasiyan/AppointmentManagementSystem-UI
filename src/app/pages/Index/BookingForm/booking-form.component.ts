import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { MessageService } from 'primeng/api';

import { ProfileDto } from 'src/app/models/profile.model';
import {
  AppointmentSlotDto,
  BookAppointmentDto
} from 'src/app/models/appointment-slot.model';
import { AppointmentService } from 'src/app/Core/Services/appointment.service';
import { AppointmentSlotService } from 'src/app/Core/Services/appointment-slot.service';
import { AuthService } from 'src/app/Core/Services/auth.service';
import { PersianDatePickerComponent } from 'src/app/Core/Components/persian-date-picker/persian-date-picker.component';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    PersianDatePickerComponent
  ],
  templateUrl: './booking-form.component.html',
  styleUrls: ['./booking-form.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class BookingFormComponent implements OnInit, OnDestroy {
  @Input() doctors: ProfileDto[] = [];
  @Input() doctorsLoading = false;

  form!: FormGroup;

  slots: AppointmentSlotDto[] = [];
  slotsLoading = false;
  selectedSlot: AppointmentSlotDto | null = null;
  submitting = false;

  private readonly destroy$ = new Subject<void>();
  private slotsRequestId = 0;

  constructor(
    private fb: FormBuilder,
    private appointmentService: AppointmentService,
    private appointmentSlotService: AppointmentSlotService,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      doctorGuid: ['', Validators.required],
      date: [null as string | null, Validators.required],
      patientNote: ['', [Validators.maxLength(1000)]]
    });

    this.form.get('doctorGuid')!.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadSlots());

    this.form.get('date')!.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadSlots());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** برای انتخاب پزشک از مودال جزئیات پزشک (IndexComponent صدا میزند) */
  selectDoctor(profileGuid: string): void {
    const current = this.form.get('doctorGuid')?.value;

    if (current === profileGuid) {
      this.loadSlots();
      return;
    }

    this.form.patchValue({ doctorGuid: profileGuid }, { emitEvent: false });
    this.loadSlots();
  }

  loadSlots(): void {
    const doctorGuid = this.form.get('doctorGuid')?.value;
    const date = this.form.get('date')?.value;

    this.slots = [];
    this.selectedSlot = null;

    if (!doctorGuid || !date) {
      this.slotsLoading = false;
      return;
    }

    const requestId = ++this.slotsRequestId;
    this.slotsLoading = true;

    this.appointmentSlotService.getPublicDay(doctorGuid, date).subscribe({
      next: (slots) => {
        if (requestId !== this.slotsRequestId) return; // پاسخ قدیمی را نادیده بگیر
        this.slots = slots ?? [];
        this.slotsLoading = false;
      },
      error: (err) => {
        if (requestId !== this.slotsRequestId) return;
        this.slots = [];
        this.slotsLoading = false;

        const detail = err?.error?.message ?? 'خطا در دریافت نوبتهای این روز.';
        this.messageService.add({
          severity: 'error',
          summary: 'خطا',
          detail
        });
      }
    });
  }

  selectSlot(slot: AppointmentSlotDto): void {
    if (slot.isReserved || slot.statusGKey === 102) {
      return;
    }
    this.selectedSlot = slot;
  }


  formatTime(time: string): string {
    return (time ?? '').substring(0, 5);
  }

  submit(): void {
    if (!this.isAuthenticated) {
      this.messageService.add({
        severity: 'warn',
        summary: 'نیاز به ورود',
        detail: 'برای ثبت نوبت ابتدا وارد حساب خود شوید.'
      });
      return;
    }

    if (this.form.invalid || !this.selectedSlot) {
      this.form.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'تکمیل فرم',
        detail: 'پزشک، تاریخ و یک نوبت آزاد را انتخاب کنید.'
      });
      return;
    }

    const rawNote = (this.form.get('patientNote')?.value ?? '').trim();

    const payload: BookAppointmentDto = {
      appointmentSlotId: this.selectedSlot.guid,
      patientNote: rawNote.length > 0 ? rawNote : null
    };


    this.submitting = true;

    this.appointmentService.book(payload).subscribe({
      next: (res) => {
        this.submitting = false;
        this.messageService.add({
          severity: 'success',
          summary: 'موفق',
          detail: res?.message ?? 'نوبت با موفقیت رزرو شد.'
        });

        this.form.get('patientNote')?.reset('');
        this.selectedSlot = null;
        this.loadSlots(); // اسلات رزروشده الان باید قرمز باشد
      },
      error: (err) => {
        this.submitting = false;
        const detail = err?.error?.message ?? 'ثبت نوبت انجام نشد. دوباره تلاش کنید.';
        this.messageService.add({
          severity: 'error',
          summary: 'خطا',
          detail
        });
        this.loadSlots();
      }
    });
  }
}
