import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateProfessionResponse,
  ProfessionDetailDto,
  ProfessionListItemDto,
  ProfessionMessageResponse,
  PublicProfessionDto,
  SaveProfessionDto
} from '../../models/profession.model';

@Injectable({
  providedIn: 'root'
})
export class ProfessionService {
  private readonly apiUrl = 'http://localhost:5045/api/Profession';

  constructor(private http: HttpClient) {}

  getPublicServices(take: number = 3): Observable<PublicProfessionDto[]> {
    const params = new HttpParams().set('take', take);

    return this.http.get<PublicProfessionDto[]>(
      `${this.apiUrl}/public`,
      { params }
    );
  }


  getAll(
    profileGuid: string,
    activeOnly: boolean = false,
    page: number = 1,
    pageSize: number = 20
  ): Observable<ProfessionListItemDto[]> {
    const params = new HttpParams()
      .set('activeOnly', activeOnly)
      .set('page', page)
      .set('pageSize', pageSize);

    return this.http.get<ProfessionListItemDto[]>(
      `${this.apiUrl}/profile/${profileGuid}`,
      { params }
    );
  }

  getById(profileGuid: string, id: string): Observable<ProfessionDetailDto> {
    return this.http.get<ProfessionDetailDto>(
      this.getItemUrl(profileGuid, id)
    );
  }

  create(
    profileGuid: string,
    dto: SaveProfessionDto
  ): Observable<CreateProfessionResponse> {
    return this.http.post<CreateProfessionResponse>(
      `${this.apiUrl}/profile/${profileGuid}`,
      dto
    );
  }

  update(
    profileGuid: string,
    id: string,
    dto: SaveProfessionDto
  ): Observable<ProfessionMessageResponse> {
    return this.http.put<ProfessionMessageResponse>(
      this.getItemUrl(profileGuid, id),
      dto
    );
  }

  updateStatus(
    profileGuid: string,
    id: string,
    active: boolean
  ): Observable<ProfessionMessageResponse> {
    return this.http.put<ProfessionMessageResponse>(
      `${this.getItemUrl(profileGuid, id)}/status`,
      active
    );
  }

  delete(profileGuid: string, id: string): Observable<ProfessionMessageResponse> {
    return this.http.delete<ProfessionMessageResponse>(
      this.getItemUrl(profileGuid, id)
    );
  }

  private getItemUrl(profileGuid: string, id: string): string {
    return `${this.apiUrl}/${id}/profile/${profileGuid}`;
  }
}
