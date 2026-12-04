import { Component, OnInit, ViewChild } from '@angular/core';
import { GalleryCategoryDto } from '../../models/gallery-category.model';
import { GalleryCategoryService } from '../../Core/Services/gallery-category.service';
import { GalleryCategoryFormComponent } from './GalleryCategoryForm/gallery-category-form.component';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-gallery-category',
  templateUrl: './gallery-category.component.html',
  styleUrls: ['./gallery-category.component.scss'],
  standalone: false
})
export class GalleryCategoryComponent implements OnInit {
  @ViewChild(GalleryCategoryFormComponent) formComponent!: GalleryCategoryFormComponent;

  items: GalleryCategoryDto[] = [];
  searchQuery: string = '';
  pageSize: number = 10;
  page: number = 1;

  columns: TableColumn[] = [
    { key: 'title', header: 'عنوان دسته‌بندی' },
    { key: 'actions', header: 'عملیات' }
  ];

  constructor(
    private galleryCategoryService: GalleryCategoryService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.galleryCategoryService.getAll(this.searchQuery, this.page, this.pageSize).subscribe({
      next: (data) => {
        this.items = data || [];
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'خطا', detail: 'دریافت اطلاعات با خطا مواجه شد.' });
      }
    });
  }

  openCreateModal(): void {
    this.formComponent?.openForCreate();
  }

  openEditModal(item: GalleryCategoryDto): void {
    this.formComponent?.openForEdit(item);
  }

  deleteItem(item: GalleryCategoryDto): void {
    const guid = (item as any).guid || (item as any).GUID;
    if (!guid) return;

    if (!confirm(`آیا از حذف دسته‌بندی "${item.title}" اطمینان دارید؟`)) return;

    this.galleryCategoryService.delete(guid).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'دسته‌بندی با موفقیت حذف شد.' });
        this.loadData();
      },
      error: (err) => {
        const msg = err.error?.message || 'خطا در حذف دسته‌بندی';
        this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
      }
    });
  }

  onSaved(): void {
    this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'عملیات با موفقیت انجام شد.' });
    this.loadData();
  }

  onOperationError(msg: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
  }
}
