import {
  Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, ChangeDetectorRef
} from '@angular/core';
import { NgForm } from '@angular/forms';
import { Observable } from 'rxjs';
import { ArticleService } from '../../../Core/Services/article.service';
import { ArticleDetailDto, SaveArticleDto } from '../../../models/article.model';

@Component({
  selector: 'app-article-form',
  templateUrl: './article-form.component.html',
  styleUrls: ['./article-form.component.scss'],
  standalone: false
})
export class ArticleFormComponent implements OnChanges {
  @Input() profileGuid!: string;
  @Input() categoryOptions: any[] = [];
  @Input() article: ArticleDetailDto | null = null;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() modalId = 'articleModal';

  @Output() saved = new EventEmitter<'create' | 'edit'>();
  @Output() operationError = new EventEmitter<string>();
  @ViewChild('articleForm') articleFormDirective?: NgForm;

  get closeBtnId(): string {
    return this.modalId + '_closeBtn';
  }

  get coverInputId(): string {
    return this.modalId + '_coverFile';
  }

  isSubmitting = false;
  selectedCoverFile: File | null = null;
  coverPreview: string | null = null;
  private readonly baseUrl = 'http://localhost:5045';

  model: {
    guid?: string;
    title: string;
    categoryGuid?: string;
    summary?: string;
    content?: string;
    coverImageAlt?: string;
    coverImageUrl?: string;
  } = this.getInitialModel();

  constructor(
    private articleService: ArticleService,
    private cdr: ChangeDetectorRef
  ) {}

  get isEditMode(): boolean {
    return this.mode === 'edit' && !!this.model.guid;
  }

  get modalTitle(): string {
    return this.isEditMode ? 'ویرایش مقاله' : 'ثبت مقاله جدید';
  }

  get modalSubtitle(): string {
    return this.isEditMode
      ? `اصلاح مشخصات مقاله: ${this.article?.title || ''}`
      : 'عنوان، محتوا و اطلاعات سئو مقاله را وارد کنید';
  }

  get submitText(): string {
    return this.isEditMode ? 'ذخیره تغییرات' : 'ثبت مقاله';
  }

  get coverDisplayUrl(): string {
    if (this.coverPreview) {
      return this.coverPreview;
    }
    if (this.model.coverImageUrl) {
      return this.model.coverImageUrl.startsWith('http')
        ? this.model.coverImageUrl
        : `${this.baseUrl}${this.model.coverImageUrl}`;
    }
    return ''; 
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['article']) {
      if (this.mode === 'edit' && this.article) {
        this.fillModelFromArticle(this.article);
      } else if (this.mode === 'create') {
        this.resetModel();
      }
    }
  }

  openForCreate(): void {
    this.mode = 'create';
    this.article = null;
    this.resetModel();
  }

  openForEdit(article: ArticleDetailDto): void {
    this.mode = 'edit';
    this.article = article;
    this.fillModelFromArticle(article);
    this.cdr.detectChanges();
  }

  private fillModelFromArticle(a: ArticleDetailDto): void {
    this.selectedCoverFile = null;
    this.coverPreview = null;

    this.model = {
      guid: a.guid,
      title: a.title ?? '',
      categoryGuid: a.categoryGuid || undefined,
      summary: a.summary ?? '',
      content: a.content ?? '',
      coverImageAlt: a.coverImageAlt ?? '',
      coverImageUrl: a.coverImageUrl
    };

    this.cdr.detectChanges();

    if (this.articleFormDirective?.form) {
      this.articleFormDirective.form.patchValue({
        title: this.model.title,
        categoryGuid: this.model.categoryGuid,
        summary: this.model.summary,
        content: this.model.content,
        coverImageAlt: this.model.coverImageAlt
      });
      this.cdr.detectChanges();
    }
  }

  private getInitialModel() {
    return {
      guid: '',
      title: '',
      categoryGuid: undefined,
      summary: '',
      content: '',
      coverImageAlt: '',
      coverImageUrl: ''
    };
  }

  private resetModel(): void {
    this.selectedCoverFile = null;
    this.coverPreview = null;
    this.model = this.getInitialModel();
  }

  onCoverSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      if (file.size > 5 * 1024 * 1024) {
        this.operationError.emit('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
        input.value = '';
        return;
      }

      this.selectedCoverFile = file;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.coverPreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeSelectedCover(fileInputRef: HTMLInputElement): void {
    this.selectedCoverFile = null;
    this.coverPreview = null;
    fileInputRef.value = '';
  }

  submit(form: NgForm): void {
    if (!form.valid || this.isSubmitting) return;

    if (!this.profileGuid) {
      this.operationError.emit('شناسه پروفایل نامعتبر است.');
      return;
    }

    if (this.isEditMode && !this.model.guid) {
      this.operationError.emit('شناسه مقاله برای ویرایش یافت نشد.');
      return;
    }

    const payload: SaveArticleDto = {
      title: this.model.title.trim(),
      categoryGuid: this.model.categoryGuid || undefined,
      summary: this.model.summary?.trim() || undefined,
      content: this.model.content?.trim() || undefined,
      coverImageAlt: this.model.coverImageAlt?.trim() || undefined
    };

    this.isSubmitting = true;

    const request$: Observable<any> = this.isEditMode
      ? this.articleService.update(this.profileGuid, this.model.guid!, payload)
      : this.articleService.create(this.profileGuid, payload);

    request$.subscribe({
      next: (response: any) => {
        let targetId = this.isEditMode ? this.model.guid : null;

        if (!targetId && response) {
          targetId = response.guid || response.id || response.data?.guid || response.data?.id;
        }

        if (this.selectedCoverFile && targetId) {
          this.uploadSelectedCover(targetId, form);
        } else {
          this.finishSubmitProcess(form);
        }
      },
      error: (err: any) => {
        this.isSubmitting = false;
        const msg = this.extractErrorMessage(
          err,
          this.isEditMode ? 'خطایی در ویرایش مقاله رخ داد.' : 'خطایی در ثبت مقاله رخ داد.'
        );
        this.operationError.emit(msg);
      }
    });
  }

  private uploadSelectedCover(articleId: string, form: NgForm): void {
    if (!this.selectedCoverFile) {
      this.finishSubmitProcess(form);
      return;
    }

    this.articleService.uploadCover(this.profileGuid, articleId, this.selectedCoverFile).subscribe({
      next: () => {
        this.finishSubmitProcess(form);
      },
      error: () => {
        this.finishSubmitProcess(form);
        this.operationError.emit('اطلاعات مقاله ذخیره شد، اما در آپلود کاور خطایی رخ داد.');
      }
    });
  }

  private finishSubmitProcess(form: NgForm): void {
    this.isSubmitting = false;
    this.closeModal();

    const mode = this.isEditMode ? 'edit' : 'create';

    if (!this.isEditMode) {
      form.resetForm();
      this.resetModel();
    }

    this.saved.emit(mode);
  }

  private closeModal(): void {
    const btn = document.getElementById(this.closeBtnId);
    if (btn) btn.click();
  }

  private extractErrorMessage(err: any, defaultMsg: string): string {
    let msg = defaultMsg;
    if (err?.error?.errors && typeof err.error.errors === 'object') {
      const firstKey = Object.keys(err.error.errors)[0];
      const errorList = err.error.errors[firstKey];
      if (Array.isArray(errorList) && errorList.length > 0) msg = errorList[0];
    } else if (typeof err?.error === 'string') {
      msg = err.error;
    } else if (err?.error?.message) {
      msg = err.error.message;
    }
    return msg;
  }
}
