import {
  Component, EventEmitter, Input, OnChanges, Output, SimpleChanges
} from '@angular/core';
import { NgForm } from '@angular/forms';
import { Observable } from 'rxjs';
import { ArticleCategoryDto } from '../../../models/article-category.model';
import { ArticleCategoryService } from '../../../Core/Services/article-category.service';

@Component({
  selector: 'app-article-category-form',
  templateUrl: './article-category-form.component.html',
  styleUrls: ['./article-category-form.component.scss'],
  standalone: false
})
export class ArticleCategoryFormComponent implements OnChanges {

  @Input() articleCategory?: ArticleCategoryDto;
  @Input() mode: 'create' | 'edit' = 'create';

  @Output() saved = new EventEmitter<'create' | 'edit'>();
  @Output() operationError = new EventEmitter<string>();

  model: {
    guid?: string;
    title: string;
  } = {
    guid: '',
    title: ''
  };

  isSubmitting = false;
  errorMessage: string | null = null;

  modalId = 'articleCategoryModal';
  private closeBtnId = 'closeArticleCategoryModalBtn';

  constructor(private service: ArticleCategoryService) {}

  get isEditMode(): boolean {
    return this.mode === 'edit' && !!this.model.guid;
  }

  get modalTitle(): string {
    return this.isEditMode ? 'ویرایش دسته‌بندی مقاله' : 'تعریف دسته‌بندی جدید';
  }

  get modalSubtitle(): string {
    return this.isEditMode
      ? 'اطلاعات دسته‌بندی انتخاب‌شده را ویرایش کنید'
      : 'عنوان دسته‌بندی جدید را برای مقالات وارد کنید';
  }

  get submitText(): string {
    return this.isEditMode ? 'ثبت تغییرات' : 'ثبت دسته‌بندی';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['articleCategory']) {
      if (this.mode === 'edit' && this.articleCategory) {
        const row: any = this.articleCategory;
        const guid = row.GUID ?? row.guid ?? row.id ?? '';

        this.model = {
          guid,
          title: row.title ?? ''
        };
      }

      if (this.mode === 'create') {
        this.resetModel();
      }

      this.errorMessage = null;
    }
  }

  openForCreate(): void {
    this.mode = 'create';
    this.articleCategory = undefined;
    this.resetModel();
    this.errorMessage = null;
  }

  openForEdit(item: any): void {
    this.mode = 'edit';
    this.articleCategory = item;
    const guid = item?.GUID ?? item?.guid ?? item?.id ?? '';

    this.model = {
      guid,
      title: item?.title ?? ''
    };

    this.errorMessage = null;
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.isSubmitting) return;

    if (this.isEditMode && !this.model.guid) {
      this.operationError.emit('شناسه رکورد یافت نشد.');
      return;
    }

    const payload: ArticleCategoryDto = {
      guid: this.model.guid ?? '',
      title: this.model.title.trim()
    };

    this.isSubmitting = true;
    this.errorMessage = null;

    const request$: Observable<any> = this.isEditMode
      ? this.service.update(this.model.guid!, payload)
      : this.service.create(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.closeModal();

        if (!this.isEditMode) {
          form.resetForm();
          this.resetModel();
        }

        this.saved.emit(this.isEditMode ? 'edit' : 'create');
      },
      error: (err: any) => {
        this.isSubmitting = false;

        let msg = this.isEditMode ? 'خطا در ویرایش دسته‌بندی' : 'خطا در ثبت دسته‌بندی';
        if (typeof err?.error === 'string') msg = err.error;
        else if (err?.error?.errors) msg = Object.values(err.error.errors).flat().join('\n');
        else if (err?.error?.message) msg = err.error.message;

        this.errorMessage = msg;
        this.operationError.emit(msg);
      }
    });
  }

  private resetModel(): void {
    this.model = { guid: '', title: '' };
  }

  private closeModal(): void {
    const btn = document.getElementById(this.closeBtnId);
    if (btn) btn.click();
  }
}
