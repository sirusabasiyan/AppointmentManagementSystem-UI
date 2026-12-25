import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AppointmentSlotDetailDto,
  AppointmentSlotDto,
  AppointmentSlotListItemDto,
  BatchCreateAppointmentSlotsDto,
  SaveAppointmentSlotDto
} from '../../models/appointment-slot.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentSlotService {
  private apiUrl = 'http://localhost:5045/api/AppointmentSlot';

  constructor(private http: HttpClient) {}

  getAll(
    profileGuid: string,
    slotDate?: string,
    page: number = 1,
    pageSize: number = 50
  ): Observable<AppointmentSlotListItemDto[]> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    if (slotDate) {
      params = params.set('slotDate', slotDate);
    }

    return this.http.get<AppointmentSlotListItemDto[]>(`${this.apiUrl}/profile/${profileGuid}`, { params });
  }

  getById(profileGuid: string, id: string): Observable<AppointmentSlotDetailDto> {
    return this.http.get<AppointmentSlotDetailDto>(`${this.apiUrl}/${id}/profile/${profileGuid}`);
  }

  create(profileGuid: string, dto: SaveAppointmentSlotDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/profile/${profileGuid}`, dto);
  }

  update(profileGuid: string, id: string, dto: SaveAppointmentSlotDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/profile/${profileGuid}`, dto);
  }

  delete(profileGuid: string, id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/profile/${profileGuid}`);
  }

  createBatch(profileGuid: string, dto: BatchCreateAppointmentSlotsDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/profile/${profileGuid}/batch`, dto);
  }

  getPublicDay(profileGuid: string, date: string): Observable<AppointmentSlotDto[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<AppointmentSlotDto[]>(
      `${this.apiUrl}/public/${profileGuid}`,
      { params }
    );
  }
}
