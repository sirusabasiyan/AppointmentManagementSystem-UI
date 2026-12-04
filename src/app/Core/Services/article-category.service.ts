import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ArticleCategoryDto, SaveArticleCategoryDto } from '../../models/article-category.model';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ArticleCategoryService {
  private apiUrl = 'http://localhost:5045/api/ArticleCategory';

  constructor(private http: HttpClient) {}

  getAll(search?: string, page: number = 1, pageSize: number = 20): Observable<ArticleCategoryDto[]> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<ArticleCategoryDto[]>(this.apiUrl, { params });
  }

  getById(guid: string): Observable<ArticleCategoryDto> {
    return this.http.get<ArticleCategoryDto>(`${this.apiUrl}/${guid}`);
  }

  create(dto: SaveArticleCategoryDto): Observable<any> {
    return this.http.post(this.apiUrl, dto);
  }

  update(guid: string, dto: SaveArticleCategoryDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${guid}`, dto);
  }

  delete(guid: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${guid}`);
  }
}
