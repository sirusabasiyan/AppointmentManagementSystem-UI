import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { finalize } from 'rxjs';
import { ProfessionService } from '../../Core/Services/profession.service';
import { ProfileService } from '../../Core/Services/profile.service';
import { ProfessionListItemDto } from '../../models/profession.model';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';
import { ProfessionFormComponent } from './ProfessionForm/profession-form.component';

@Component({
  selector: 'app-profession',
  templateUrl: './profession.component.html',
  styleUrls: ['./profession.component.scss'],
  standalone: false
})
export class ProfessionComponent implements OnInit {
  @ViewChild(ProfessionFormComponent) formComponent?: ProfessionFormComponent;

  professions: ProfessionListItemDto[] = [];
  currentProfileGuid = '';

  readonly pageSize = 10;
  page = 1;
  hasNextPage = false;

  isLoading = false;
  isRowBusy = false;

  readonly columns: TableColumn[] = [
    { key: 'title', header: 'عنوان خدمت' },
    { key: 'durationMinutes', header: 'مدت زمان', width: '120px' },
    { key: 'price', header: 'تعرفه', width: '130px' },
    { key: 'isActive', header: 'وضعیت', width: '120px' },
    { key: 'actions', header: 'عملیات' }
  ];

  constructor(
    private professionService: ProfessionService,
    private profileService: ProfileService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadProfileAndData();
  }

  private loadProfileAndData(): void {
    this.profileService.getMine().subscribe({
      next: (response) => {
        const profile = response as { guid?: string } | null;

        if (!profile?.guid) {
          this.showError('ابتدا پروفایل خود را تکمیل کنید.');
          return;
        }

        this.currentProfileGuid = profile.guid;
        this.loadProfessions();
      },
      error: () => {
        this.showError('اطلاعات پروفایل دریافت نشد.');
      }
    });
  }

  loadProfessions(targetPage: number = this.page): void {
    if (!this.currentProfileGuid || this.isLoading || targetPage < 1) return;

    this.isLoading = true;

    this.professionService
      .getAll(this.currentProfileGuid, false, targetPage, this.pageSize)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (items) => {
          // API تعداد کل را نمی‌دهد. اگر صفحه بعد خالی بود، در همین صفحه می‌مانیم.
          if (targetPage > this.page && items.length === 0) {
            this.hasNextPage = false;
            return;
          }

          this.professions = items;
          this.page = targetPage;
          this.hasNextPage = items.length === this.pageSize;
        },
        error: () => {
          this.showError('خطا در دریافت لیست خدمات.');
        }
      });
  }

  openCreateModal(): void {
    if (!this.currentProfileGuid || this.isLoading || this.isRowBusy) return;

    this.formComponent?.openForCreate();
  }

  openEditModal(item: ProfessionListItemDto): void {
    if (!this.canUseRow()) return;

    this.isRowBusy = true;

    this.professionService
      .getById(this.currentProfileGuid, item.guid)
      .pipe(finalize(() => (this.isRowBusy = false)))
      .subscribe({
        next: (detail) => this.formComponent?.openForEdit(detail),
        error: (err) => {
          this.showError(err?.error?.message || 'خطا در بارگذاری مشخصات خدمت.');
        }
      });
  }

  updateStatus(item: ProfessionListItemDto, input: HTMLInputElement): void {
    const newStatus = input.checked;

    // سوئیچ فقط بعد از موفقیت درخواست تغییر کند.
    input.checked = item.isActive;

    if (!this.canUseRow() || newStatus === item.isActive) return;

    this.isRowBusy = true;

    this.professionService
      .updateStatus(this.currentProfileGuid, item.guid, newStatus)
      .pipe(finalize(() => (this.isRowBusy = false)))
      .subscribe({
        next: (response) => {
          item.isActive = newStatus;
          this.showSuccess(response.message);
        },
        error: (err) => {
          this.showError(err?.error?.message || 'خطا در تغییر وضعیت خدمت.');
        }
      });
  }

  deleteProfession(item: ProfessionListItemDto): void {
    if (!this.canUseRow()) return;
    if (!confirm(`آیا از حذف خدمت «${item.title}» مطمئن هستید؟`)) return;

    this.isRowBusy = true;

    this.professionService
      .delete(this.currentProfileGuid, item.guid)
      .pipe(finalize(() => (this.isRowBusy = false)))
      .subscribe({
        next: (response) => {
          this.showSuccess(response.message);

          const targetPage =
            this.professions.length === 1 && this.page > 1
              ? this.page - 1
              : this.page;

          this.loadProfessions(targetPage);
        },
        error: (err) => {
          this.showError(err?.error?.message || 'خطا در حذف خدمت.');
        }
      });
  }

  onFormSaved(mode: 'create' | 'edit'): void {
    this.showSuccess(
      mode === 'create'
        ? 'خدمت جدید با موفقیت ثبت شد.'
        : 'تغییرات خدمت ذخیره شد.'
    );

    this.loadProfessions(mode === 'create' ? 1 : this.page);
  }

  showError(message: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: message });
  }

  private showSuccess(message: string): void {
    this.messageService.add({ severity: 'success', summary: 'موفق', detail: message });
  }

  private canUseRow(): boolean {
    return !!this.currentProfileGuid && !this.isLoading && !this.isRowBusy;
  }
}
