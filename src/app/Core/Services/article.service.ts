import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ArticleDetailDto, ArticleListItemDto, PublicArticleDto, SaveArticleDto } from '../../models/article.model';

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private apiUrl = 'http://localhost:5045/api/Article';

  constructor(private http: HttpClient) {}

  getPublicArticles(take: number = 3): Observable<PublicArticleDto[]> {
    const params = new HttpParams().set('take', take);

    return this.http.get<PublicArticleDto[]>(
      `${this.apiUrl}/public`,
      { params }
    );
  }

  getAll(profileGuid: string, publishedOnly: boolean = false, page: number = 1, pageSize: number = 20): Observable<ArticleListItemDto[]> {
    const params = new HttpParams()
      .set('publishedOnly', publishedOnly)
      .set('page', page)
      .set('pageSize', pageSize);

    return this.http.get<ArticleListItemDto[]>(`${this.apiUrl}/profile/${profileGuid}`, { params });
  }

  getById(profileGuid: string, id: string): Observable<ArticleDetailDto> {
    return this.http.get<ArticleDetailDto>(`${this.apiUrl}/${id}/profile/${profileGuid}`);
  }

  create(profileGuid: string, dto: SaveArticleDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/profile/${profileGuid}`, dto);
  }

  update(profileGuid: string, id: string, dto: SaveArticleDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/profile/${profileGuid}`, dto);
  }

  delete(profileGuid: string, id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/profile/${profileGuid}`);
  }

  publish(profileGuid: string, id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/profile/${profileGuid}/publish`, {});
  }

  updateVisibility(profileGuid: string, id: string, hidden: boolean): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/profile/${profileGuid}/visibility`, hidden);
  }

  uploadCover(profileGuid: string, id: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/${id}/profile/${profileGuid}/cover`, formData);
  }
}
