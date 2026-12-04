import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ArticleService } from '../../Core/Services/article.service';
import { ProfileService } from '../../Core/Services/profile.service';
import { ArticleCategoryService } from '../../Core/Services/article-category.service';
import { ArticleDetailDto, ArticleListItemDto } from '../../models/article.model';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';
import { ArticleFormComponent } from './ArticleForm/article-form.component';

@Component({
  selector: 'app-article',
  templateUrl: './article.component.html',
  styleUrls: ['./article.component.scss'],
  standalone: false
})
export class ArticleComponent implements OnInit {
  @ViewChild(ArticleFormComponent) formComponent!: ArticleFormComponent;

  articles: ArticleListItemDto[] = [];
  categoryOptions: any[] = [];
  currentProfileGuid: string = '';
  selectedArticle: ArticleDetailDto | null = null;
  formMode: 'create' | 'edit' = 'create';

  columns: TableColumn[] = [
    { key: 'title', header: 'عنوان مقاله' },
    { key: 'categoryTitle', header: 'دسته‌بندی', width: '150px' },
    { key: 'publishedAt', header: 'وضعیت', width: '120px' },
    { key: 'isHidden', header: 'نمایش', width: '100px' },
    { key: 'actions', header: 'عملیات' }

  ];


  constructor(
    private articleService: ArticleService,
    private profileService: ProfileService,
    private categoryService: ArticleCategoryService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadProfileAndData();
  }

  loadProfileAndData(): void {
    this.profileService.getMine().subscribe({
      next: (profile: any) => {
        if (profile && profile.guid) {
          this.currentProfileGuid = profile.guid;
          this.loadArticles();
          this.loadCategories();
        }
      },
      error: () => {
        this.showError('اطلاعات پروفایل دریافت نشد. (لطفا پروفایل خود را تکمیل کنید)');
      }
    });
  }

  loadArticles(): void {
    if (!this.currentProfileGuid) return;
    this.articleService.getAll(this.currentProfileGuid).subscribe({
      next: (res) => {
        this.articles = res;
      },
      error: () => {
        this.showError('خطا در دریافت لیست مقالات.');
      }
    });
  }

    loadCategories(): void {
    this.categoryService.getAll(undefined, 1, 100).subscribe({
        next: (res: any) => {
        const list = Array.isArray(res) ? res : (res?.items ?? res?.data ?? []);
        this.categoryOptions = [...list];
        },
        error: (err) => {
        console.error('خطا در دریافت دسته‌بندی‌ها:', err);
        this.categoryOptions = [];
        }
    });
    }



  openCreateModal(): void {
    this.formMode = 'create';
    this.selectedArticle = null;
    this.formComponent?.openForCreate();
  }

  openEditModal(item: ArticleListItemDto): void {
    this.formMode = 'edit';
    this.articleService.getById(this.currentProfileGuid, item.guid).subscribe({
      next: (detail) => {
        this.selectedArticle = detail;
        this.formComponent?.openForEdit(detail);
      },
      error: () => {
        this.showError('خطا در بارگذاری جزئیات مقاله.');
      }
    });
  }

  publishArticle(item: ArticleListItemDto): void {
    this.articleService.publish(this.currentProfileGuid, item.guid).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'مقاله با موفقیت منتشر شد.' });
        this.loadArticles();
      },
      error: (err) => {
        this.showError(err?.error?.message || 'خطا در انتشار مقاله.');
      }
    });
  }

  toggleVisibility(item: ArticleListItemDto): void {
    const newHiddenState = !item.isHidden;
    this.articleService.updateVisibility(this.currentProfileGuid, item.guid, newHiddenState).subscribe({
      next: () => {
        item.isHidden = newHiddenState;
        this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'وضعیت نمایش مقاله تغییر یافت.' });
      },
      error: (err) => {
        this.showError(err?.error?.message || 'خطا در تغییر وضعیت نمایش.');
      }
    });
  }

  deleteArticle(item: ArticleListItemDto): void {
    if (!confirm(`آیا از حذف مقاله "${item.title}" اطمینان دارید؟`)) return;

    this.articleService.delete(this.currentProfileGuid, item.guid).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'مقاله با موفقیت حذف شد.' });
        this.loadArticles();
      },
      error: (err) => {
        this.showError(err?.error?.message || 'خطا در حذف مقاله.');
      }
    });
  }

  onFormSaved(): void {
    this.messageService.add({
      severity: 'success',
      summary: 'موفقیت‌آمیز',
      detail: this.formMode === 'create' ? 'مقاله جدید با موفقیت ثبت شد.' : 'تغییرات مقاله ذخیره شد.'
    });
    this.loadArticles();
  }

  showError(msg: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
  }
}
