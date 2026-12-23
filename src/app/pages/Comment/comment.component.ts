import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { CommentService } from '../../Core/Services/comment.service';
import { ProfileService } from '../../Core/Services/profile.service';
import { CommentDto } from '../../models/comment.model';
import { TableColumn } from '../../shared/generic-table/generic-table.Model';
import { CommentFormComponent } from './CommentForm/comment-form.component';

@Component({
  selector: 'app-comment',
  templateUrl: './comment.component.html',
  styleUrls: ['./comment.component.scss'],
  standalone: false
})
export class CommentComponent implements OnInit {
  @ViewChild(CommentFormComponent) formComponent!: CommentFormComponent;

  comments: CommentDto[] = [];
  currentProfileGuid: string = '';
  selectedStatusFilter: number | null = null;

  columns: TableColumn[] = [
    { key: 'authorName', header: 'فرستنده', width: '150px' },
    { key: 'text', header: 'متن دیدگاه' },
    { key: 'rating', header: 'امتیاز', width: '90px' },
    { key: 'statusTitle', header: 'وضعیت', width: '130px' },
    { key: 'created', header: 'تاریخ ثبت', width: '110px' },
    { key: 'actions', header: 'عملیات', width: '140px' }
  ];

  constructor(
    private commentService: CommentService,
    private profileService: ProfileService,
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
          this.loadComments();
        }
      },
      error: () => {
        this.showError('اطلاعات پروفایل دریافت نشد. (لطفا ابتدا پروفایل خود را تکمیل کنید)');
      }
    });
  }

  loadComments(): void {
    if (!this.currentProfileGuid) return;

    this.commentService.getAllForAdmin(this.currentProfileGuid, this.selectedStatusFilter ?? undefined).subscribe({
      next: (res) => {
        this.comments = res || [];
      },
      error: () => {
        this.showError('خطا در دریافت لیست دیدگاه‌ها.');
      }
    });
  }

  openReplyModal(item: CommentDto): void {
    this.formComponent?.openForReply(item);
  }

  updateStatus(item: CommentDto, newStatusGKey: number): void {
    const statusLabel = newStatusGKey === 302 ? 'تایید' : 'رد';
    
    this.commentService.changeStatus(item.guid, newStatusGKey).subscribe({
      next: () => {
        item.statusGKey = newStatusGKey;
        this.messageService.add({
          severity: 'success',
          summary: 'موفق',
          detail: `دیدگاه با موفقیت ${statusLabel} شد.`
        });
        this.loadComments();
      },
      error: (err) => {
        this.showError(err?.error?.message || `خطا در ${statusLabel} دیدگاه.`);
      }
    });
  }

  deleteComment(item: CommentDto): void {
    if (!confirm('آیا از حذف این دیدگاه اطمینان دارید؟')) return;

    this.commentService.delete(item.guid).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'موفق',
          detail: 'دیدگاه با موفقیت حذف شد.'
        });
        this.loadComments();
      },
      error: (err) => {
        this.showError(err?.error?.message || 'خطا در حذف دیدگاه.');
      }
    });
  }

  onFormSaved(): void {
    this.messageService.add({
      severity: 'success',
      summary: 'موفقیت‌آمیز',
      detail: 'پاسخ با موفقیت ارسال شد.'
    });
    this.loadComments();
  }

  showError(msg: string): void {
    this.messageService.add({ severity: 'error', summary: 'خطا', detail: msg });
  }
}
