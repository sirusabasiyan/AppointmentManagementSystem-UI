import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ArticleCategoryDto } from '../../models/article-category.model';
import { ArticleCategoryService } from '../../Core/Services/article-category.service';
import { ArticleCategoryFormComponent } from './ArticleCategoryForm/article-category-form.component';
import { MessageService } from 'primeng/api'; 
import { TableColumn } from 'src/app/shared/generic-table/generic-table.Model';

@Component({
  selector: 'app-article-category',
  standalone: false,
  templateUrl: './article-category.component.html',
  styleUrls: ['./article-category.component.scss']
})
export class ArticleCategoryComponent implements OnInit {
  @ViewChild(ArticleCategoryFormComponent) formComponent!: ArticleCategoryFormComponent;

  items: ArticleCategoryDto[] = [];
  searchQuery: string = '';
  pageSize: number = 10;
  page: number = 1;

  columns: TableColumn[] = [
    { key: 'title', header: 'عنوان دسته‌بندی' },
    { key: 'actions', header: 'عملیات' }
  ];


  constructor(
    private service: ArticleCategoryService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.service.getAll(this.searchQuery, this.page, this.pageSize).subscribe({
      next: (data) => {
        this.items = data;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'خطا', detail: 'دریافت اطلاعات با خطا مواجه شد.' });
      }
    });
  }

  onSearch(): void {
    this.page = 1;
    this.loadData();
  }

  openCreateModal(): void {
    this.formComponent.openForCreate();
  }

  openEditModal(item: ArticleCategoryDto): void {
    this.formComponent.openForEdit(item);
  }

  deleteItem(item: ArticleCategoryDto): void {
    const guid = item.guid;
    if (!guid) return;

    if (confirm(`آیا از حذف دسته‌بندی "${item.title}" اطمینان دارید؟`)) {
      this.service.delete(guid).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'دسته‌بندی با موفقیت حذف شد.' });
          this.loadData();
        },
        error: (err) => {
          const msg = err?.error?.message || 'خطا در حذف دسته‌بندی';
          this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
        }
      });
    }
  }

  onSaved(): void {
    this.messageService.add({ severity: 'success', summary: 'موفق', detail: 'عملیات با موفقیت انجام شد.' });
    this.loadData();
  }

  onOperationError(errorMsg: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: errorMsg });
  }
}
