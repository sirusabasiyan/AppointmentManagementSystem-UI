import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  GalleryDetailDto,
  GalleryImageItemDto,
  GalleryListItemDto,
  GalleryPagedResponse,
  GalleryUploadResponse,
  PublicGalleryDto,
  SaveGalleryDto
} from '../../models/gallery.model';

@Injectable({
  providedIn: 'root'
})
export class GalleryService {
  private readonly serverBaseUrl = 'http://localhost:5045';
  private readonly apiUrl = `${this.serverBaseUrl}/api/Galleries`;

  constructor(private http: HttpClient) {}

  getPagedList(
    search?: string,
    categoryGuid?: string,
    isActive?: boolean,
    page: number = 1,
    pageSize: number = 10
  ): Observable<GalleryPagedResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }

    if (categoryGuid) {
      params = params.set('categoryGuid', categoryGuid);
    }

    if (isActive !== undefined && isActive !== null) {
      params = params.set('isActive', isActive.toString());
    }

    return this.http.get<GalleryPagedResponse>(this.apiUrl, { params });
  }

  getById(id: string): Observable<GalleryDetailDto> {
    return this.http.get<GalleryDetailDto>(`${this.apiUrl}/${id}`);
  }

  // getPublicList(categoryGuid?: string): Observable<GalleryListItemDto[]> {
  //   let params = new HttpParams();

  //   if (categoryGuid) {
  //     params = params.set('categoryGuid', categoryGuid);
  //   }

  //   return this.http.get<GalleryListItemDto[]>(
  //     `${this.apiUrl}/public`,
  //     { params }
  //   );
  // }

  getPublicList(
    take: number = 3,
    categoryGuid?: string
  ): Observable<PublicGalleryDto[]> {
    let params = new HttpParams()
      .set('take', take.toString());

    if (categoryGuid) {
      params = params.set('categoryGuid', categoryGuid);
    }

    return this.http.get<PublicGalleryDto[]>(
      `${this.apiUrl}/public`,
      { params }
    );
  }


  create(
    dto: SaveGalleryDto
  ): Observable<{ message: string; data: GalleryDetailDto }> {
    return this.http.post<{ message: string; data: GalleryDetailDto }>(
      this.apiUrl,
      dto
    );
  }

  update(
    id: string,
    dto: SaveGalleryDto
  ): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${this.apiUrl}/${id}`,
      dto
    );
  }

  uploadImages(
    galleryId: string,
    files: File[]
  ): Observable<GalleryUploadResponse> {
    const formData = new FormData();

    for (const file of files) {
      formData.append('files', file, file.name);
    }

    return this.http.post<GalleryUploadResponse>(
      `${this.apiUrl}/${galleryId}/images`,
      formData
    );
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${id}`
    );
  }

  getImageUrl(imageUrl: string | null | undefined): string {
    if (!imageUrl) {
      return '';
    }

    if (/^(https?:|blob:|data:)/i.test(imageUrl)) {
      return imageUrl;
    }

    const normalizedPath = imageUrl.startsWith('/')
      ? imageUrl
      : `/${imageUrl}`;

    return `${this.serverBaseUrl}${normalizedPath}`;
  }
}
