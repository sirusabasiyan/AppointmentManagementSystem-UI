import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  GalleryCategoryDto,
  SaveGalleryCategoryDto
} from 'src/app/models/gallery-category.model';

@Injectable({
  providedIn: 'root'
})
export class GalleryCategoryService {
  private readonly apiUrl = 'http://localhost:5045/api/gallery-categories';

  constructor(private http: HttpClient) {}

  getAll(
    search?: string,
    page: number = 1,
    pageSize: number = 20
  ): Observable<GalleryCategoryDto[]> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<GalleryCategoryDto[]>(
      `${this.apiUrl}/mine/list`,
      { params }
    );
  }

  getById(guid: string): Observable<GalleryCategoryDto> {
    return this.http.get<GalleryCategoryDto>(`${this.apiUrl}/${guid}`);
  }

  create(dto: SaveGalleryCategoryDto): Observable<GalleryCategoryDto> {
    return this.http.post<GalleryCategoryDto>(this.apiUrl, dto);
  }

  update(guid: string, dto: SaveGalleryCategoryDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${guid}`, dto);
  }

  delete(guid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${guid}`);
  }
}
