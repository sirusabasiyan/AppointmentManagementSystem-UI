import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AppointmentDetailDto,
  AppointmentListItemDto,
  ChangeAppointmentStatusDto
} from '../../models/appointment.model';
import { BookAppointmentDto, BookAppointmentResult } from 'src/app/models/appointment-slot.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = 'http://localhost:5045/api/Appointment';

  constructor(private http: HttpClient) {}

  // دریافت لیست نوبت‌های پروفایل جاری پزشک با فیلتر تاریخ و وضعیت
  getByProfile(
    profileGuid: string,
    date?: string,
    statusGKey?: number,
    page: number = 1,
    pageSize: number = 50
  ): Observable<AppointmentListItemDto[]> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (date) {
      params = params.set('date', date);
    }
    if (statusGKey !== undefined && statusGKey !== null) {
      params = params.set('statusGKey', statusGKey.toString());
    }

    return this.http.get<AppointmentListItemDto[]>(`${this.apiUrl}/profile/${profileGuid}`, { params });
  }

  // دریافت جزئیات یک نوبت (برای نمایش یادداشت بیمار و منشی)
  getById(id: string): Observable<AppointmentDetailDto> {
    return this.http.get<AppointmentDetailDto>(`${this.apiUrl}/${id}`);
  }

  // تغییر وضعیت نوبت (تایید، لغو، تکمیل و...)
  changeStatus(id: string, dto: ChangeAppointmentStatusDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/change-status`, dto);
  }


book(dto: BookAppointmentDto): Observable<BookAppointmentResult> {
  return this.http.post<BookAppointmentResult>(`${this.apiUrl}/book`, dto);
}

}
