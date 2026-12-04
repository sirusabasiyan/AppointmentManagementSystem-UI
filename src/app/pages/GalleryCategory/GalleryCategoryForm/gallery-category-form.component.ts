import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GalleryCategoryDto, SaveGalleryCategoryDto } from '../../../models/gallery-category.model';
import { GalleryCategoryService } from '../../../Core/Services/gallery-category.service';

@Component({
  selector: 'app-gallery-category-form',
  templateUrl: './gallery-category-form.component.html',
  styleUrls: ['./gallery-category-form.component.scss'],
  standalone: false
})
export class GalleryCategoryFormComponent implements OnChanges {
  @Input() galleryCategory?: GalleryCategoryDto;
  @Input() mode: 'create' | 'edit' = 'create';
  @Output() saved = new EventEmitter<'create' | 'edit'>();
  @Output() operationError = new EventEmitter<string>();

  model: SaveGalleryCategoryDto = { title: '' };
  isSubmitting = false;
  errorMessage: string | null = null;
  
  readonly modalId = 'galleryCategoryModal';
  closeBtnId = 'closeGalleryCategoryModalBtn';

  get isEditMode(): boolean {
    return this.mode === 'edit' && !!(this.galleryCategory as any)?.guid;
  }

  get modalTitle(): string {
    return this.isEditMode ? 'ویرایش دسته‌بندی نمونه‌کار' : 'تعریف دسته‌بندی جدید نمونه‌کار';
  }

  get submitText(): string {
    return this.isEditMode ? 'ثبت تغییرات' : 'ثبت دسته‌بندی';
  }

  constructor(private galleryCategoryService: GalleryCategoryService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['galleryCategory'] && this.galleryCategory) {
      this.model.title = this.galleryCategory.title || '';
    }
  }

  openForCreate(): void {
    this.mode = 'create';
    this.galleryCategory = undefined;
    this.model = { title: '' };
    this.errorMessage = null;
  }

  openForEdit(item: GalleryCategoryDto): void {
    this.mode = 'edit';
    this.galleryCategory = item;
    this.model = { title: item.title };
    this.errorMessage = null;
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    this.errorMessage = null;

    const payload: SaveGalleryCategoryDto = {
      title: this.model.title.trim()
    };

    const guid = (this.galleryCategory as any)?.guid || (this.galleryCategory as any)?.GUID;
    
    // مشخص کردن صریح نوع برای رفع خطای TS2349
    const request$: Observable<unknown> = this.isEditMode && guid
      ? this.galleryCategoryService.update(guid, payload)
      : this.galleryCategoryService.create(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.closeModal();
        this.saved.emit(this.mode);
      },
      error: (err: HttpErrorResponse | any) => { // تایپ صریح برای رفع خطای TS7006
        this.isSubmitting = false;
        let msg = 'خطایی در ذخیره اطلاعات رخ داد.';
        if (typeof err.error === 'string') {
          msg = err.error;
        } else if (err.error?.errors) {
          msg = Object.values(err.error.errors).flat().join('\n');
        } else if (err.error?.error) {
          msg = err.error.error;
        } else if (err.error?.message) {
          msg = err.error.message;
        }
        this.errorMessage = msg;
        this.operationError.emit(msg);
      }
    });
  }

  private closeModal(): void {
    document.getElementById(this.closeBtnId)?.click();
  }
}
