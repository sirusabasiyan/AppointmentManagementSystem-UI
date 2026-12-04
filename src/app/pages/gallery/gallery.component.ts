import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';

import { GalleryListItemDto } from '../../models/gallery.model';
import { GalleryService } from '../../Core/Services/gallery.service';
import { GalleryFormComponent } from './gallery-form/gallery-form.component';
import { GalleryCategoryService } from '../../Core/Services/gallery-category.service';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';

@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss'],
  standalone: false
})
export class GalleryComponent implements OnInit {
  @ViewChild(GalleryFormComponent)
  galleryFormModal!: GalleryFormComponent;

  items: GalleryListItemDto[] = [];
  categories: { guid: string; title: string }[] = [];

  columns: TableColumn[] = [
    { key: 'title', header: 'عنوان' },
    { key: 'categoryTitle', header: 'دسته‌بندی', width: '160px' },
    { key: 'displayOrder', header: 'ترتیب نمایش', width: '120px' },
    { key: 'isActive', header: 'وضعیت', width: '110px' },
    { key: 'created', header: 'تاریخ ثبت', width: '140px' },
    { key: 'actions', header: 'عملیات', width: '170px' }
  ];

  searchQuery = '';
  selectedCategoryGuid = '';
  selectedIsActive: boolean | null = null;

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  isLoading = false;

  constructor(
    private galleryService: GalleryService,
    private categoryService: GalleryCategoryService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadGalleries();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        this.categories = res || [];
      },
      error: () => {
        this.categories = [];
        this.showError('خطا در دریافت دسته‌بندی‌ها.');
      }
    });
  }

  loadGalleries(): void {
    this.isLoading = true;

    this.galleryService.getPagedList(
      this.searchQuery,
      this.selectedCategoryGuid || undefined,
      this.selectedIsActive ?? undefined,
      this.currentPage,
      this.pageSize
    ).subscribe({
      next: res => {
        this.items = res.items || [];
        this.totalCount = res.totalCount || 0;
        this.isLoading = false;
      },
      error: err => {
        this.isLoading = false;
        this.showError(
          err?.error?.message || 'خطا در دریافت لیست نمونه‌کارها.'
        );
      }
    });
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.loadGalleries();
  }

  onCategoryChange(categoryGuid: string): void {
    this.selectedCategoryGuid = categoryGuid;
    this.currentPage = 1;
    this.loadGalleries();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadGalleries();
  }

  openCreateModal(): void {
    if (!this.galleryFormModal) {
      return;
    }

    this.galleryFormModal.categories = this.categories;
    this.galleryFormModal.openForCreate();
  }

  openEditModal(guid: string): void {
    this.isLoading = true;

    this.galleryService.getById(guid).subscribe({
      next: detail => {
        this.isLoading = false;

        if (!this.galleryFormModal) {
          return;
        }

        this.galleryFormModal.categories = this.categories;
        this.galleryFormModal.openForEdit(detail);
      },
      error: err => {
        this.isLoading = false;
        this.showError(
          err?.error?.message || 'خطا در دریافت جزئیات نمونه‌کار.'
        );
      }
    });
  }

  deleteGallery(guid: string, title: string): void {
    if (!confirm(`آیا از حذف نمونه‌کار «${title}» اطمینان دارید؟`)) {
      return;
    }

    this.galleryService.delete(guid).subscribe({
      next: res => {
        this.messageService.add({
          severity: 'success',
          summary: 'موفق',
          detail: res?.message || 'نمونه‌کار با موفقیت حذف شد.'
        });

        this.loadGalleries();
      },
      error: err => {
        this.showError(
          err?.error?.message || 'خطا در حذف نمونه‌کار.'
        );
      }
    });
  }

  onFormSaved(mode: 'create' | 'edit'): void {
    this.messageService.add({
      severity: 'success',
      summary: 'موفقیت‌آمیز',
      detail: mode === 'create'
        ? 'نمونه‌کار جدید با موفقیت ثبت شد.'
        : 'تغییرات نمونه‌کار ذخیره شد.'
    });

    this.loadGalleries();
  }

  onFormError(message: string): void {
    this.showError(message);
  }

  private showError(message: string): void {
    this.messageService.add({
      severity: 'error',
      summary: 'خطا',
      detail: message
    });
  }
}
