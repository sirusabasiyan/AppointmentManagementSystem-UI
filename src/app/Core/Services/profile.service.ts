import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProfileDto, UpsertProfileDto } from 'src/app/models/profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly baseUrl = 'http://localhost:5045/api/Profile';

  constructor(private http: HttpClient) {}

  getDoctors(): Observable<ProfileDto[]> {
    return this.http.get<ProfileDto[]>(`${this.baseUrl}/doctors`);
  }

  getMine(): Observable<ProfileDto> {
    return this.http.get<ProfileDto>(`${this.baseUrl}/my-profile`);
  }

  saveMine(profile: UpsertProfileDto): Observable<ProfileDto> {
    return this.http.post<ProfileDto>(`${this.baseUrl}/my-profile`, profile);
  }

  uploadAvatar(file: File): Observable<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ avatarUrl: string }>(`${this.baseUrl}/my-profile/avatar`, formData);
  }
}
