import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CommentDto, CreateCommentDto, PublicCommentDto, UpdateCommentStatusDto } from '../../models/comment.model';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = 'http://localhost:5045/api/Comment';

  constructor(private http: HttpClient) {}

  /**
   * دریافت دیدگاه‌های عمومی و تایید شده یک پروفایل به صورت ساختار درختی
   */
  getByProfile(profileGuid: string): Observable<CommentDto[]> {
    return this.http.get<CommentDto[]>(`${this.apiUrl}/profile/${profileGuid}`);
  }

  /**
   * دریافت لیست تمام کامنت‌ها برای پنل مدیریت با امکان فیلتر
   */
  getAllForAdmin(profileGuid?: string, statusGKey?: number): Observable<CommentDto[]> {
    let params = new HttpParams();
    if (profileGuid) {
      params = params.set('profileGuid', profileGuid);
    }
    if (statusGKey !== undefined && statusGKey !== null) {
      params = params.set('statusGKey', statusGKey.toString());
    }

    return this.http.get<CommentDto[]>(`${this.apiUrl}/admin`, { params });
  }

  /**
   * دریافت یک دیدگاه بر اساس شناسه
   */
  getById(id: string): Observable<CommentDto> {
    return this.http.get<CommentDto>(`${this.apiUrl}/${id}`);
  }

  /**
   * ثبت دیدگاه یا ثبت پاسخ به یک دیدگاه
   */
  create(dto: CreateCommentDto): Observable<CommentDto> {
    return this.http.post<CommentDto>(this.apiUrl, dto);
  }

  /**
   * تغییر وضعیت دیدگاه (تایید / رد / در انتظار)
   */
  changeStatus(id: string, statusGKey: number): Observable<CommentDto> {
    const payload: UpdateCommentStatusDto = { statusGKey };
    return this.http.put<CommentDto>(`${this.apiUrl}/${id}/status`, payload);
  }

  /**
   * حذف نرم دیدگاه
   */
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * دریافت نظرات تایید شده عمومی برای صفحه اصلی
   */
  getPublicReviews(take: number = 3): Observable<PublicCommentDto[]> {
    const params = new HttpParams().set('take', take.toString());
    return this.http.get<PublicCommentDto[]>(`${this.apiUrl}/public-reviews`, { params });
  }

}
