import { Component, Input } from '@angular/core';
import { AppointmentDetailDto } from 'src/app/models/appointment.model';

@Component({
  selector: 'app-appointment-detail-modal',
  templateUrl: './appointment-detail-modal.component.html',
  standalone: false
})
export class AppointmentDetailModalComponent {
  @Input() modalId = 'appointmentDetailModal';
  appointment: AppointmentDetailDto | null = null;

  open(data: AppointmentDetailDto): void {
    this.appointment = data;
  }

  toJalali(dateStr?: string): string {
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
