import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ChangeDetectorRef
} from '@angular/core';
import { NgForm } from '@angular/forms';
import { CommentService } from '../../../Core/Services/comment.service';
import { CommentDto, CreateCommentDto } from '../../../models/comment.model';

@Component({
  selector: 'app-comment-form',
  templateUrl: './comment-form.component.html',
  styleUrls: ['./comment-form.component.scss'],
  standalone: false
})
export class CommentFormComponent {
  @Input() profileGuid!: string;
  @Input() modalId = 'commentModal';

  @Output() saved = new EventEmitter<void>();
  @Output() operationError = new EventEmitter<string>();
  @ViewChild('commentForm') commentFormDirective?: NgForm;

  parentComment: CommentDto | null = null;
  isSubmitting = false;

  model: {
    text: string;
  } = { text: '' };

  get closeBtnId(): string {
    return this.modalId + '_closeBtn';
  }

  get modalTitle(): string {
    return 'پاسخ به دیدگاه';
  }

  get modalSubtitle(): string {
    return this.parentComment
      ? `در حال پاسخ به دیدگاه ${this.parentComment.authorName || 'کاربر'}`
      : 'ثبت پاسخ رسمی پزشک / مدیر';
  }

  constructor(
    private commentService: CommentService,
    private cdr: ChangeDetectorRef
  ) {}

  openForReply(parent: CommentDto): void {
    this.parentComment = parent;
    this.model = { text: '' };
    this.cdr.detectChanges();

    if (this.commentFormDirective?.form) {
      this.commentFormDirective.resetForm();
    }
  }

  submit(form: NgForm): void {
    if (!form.valid || this.isSubmitting) return;

    if (!this.profileGuid) {
      this.operationError.emit('شناسه پروفایل یافت نشد.');
      return;
    }

    if (!this.parentComment?.guid) {
      this.operationError.emit('دیدگاه مرجع یافت نشد.');
      return;
    }

    const payload: CreateCommentDto = {
      profileGuid: this.profileGuid,
      parentCommentGuid: this.parentComment.guid,
      text: this.model.text.trim()
    };

    this.isSubmitting = true;

    this.commentService.create(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.closeModal();
        form.resetForm();
        this.saved.emit();
      },
      error: (err: any) => {
        this.isSubmitting = false;
        const msg = this.extractErrorMessage(err, 'خطایی در ثبت پاسخ رخ داد.');
        this.operationError.emit(msg);
      }
    });
  }

  private closeModal(): void {
    const btn = document.getElementById(this.closeBtnId);
    if (btn) btn.click();
  }

  private extractErrorMessage(err: any, defaultMsg: string): string {
    let msg = defaultMsg;
    if (err?.error?.message) {
      msg = err.error.message;
    } else if (typeof err?.error === 'string') {
      msg = err.error;
    }
    return msg;
  }
}
