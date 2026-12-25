import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentService } from 'src/app/Core/Services/comment.service';
import { PublicCommentDto, CreateCommentDto } from 'src/app/models/comment.model';
import { ProfileDto } from 'src/app/models/profile.model';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-doctor-reviews-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './doctor-reviews-section.component.html',
  styleUrls: ['./doctor-reviews-section.component.scss']
})
export class DoctorReviewsSectionComponent implements OnInit {
  @Input() doctors: ProfileDto[] = [];

  reviews: PublicCommentDto[] = [];
  reviewsLoading = false;

  reviewForm!: FormGroup;
  isSubmitting = false;
  submitSuccessMessage = '';
  submitErrorMessage = '';

constructor(
  private fb: FormBuilder,
  private commentService: CommentService,
  private router: Router
) {}

  ngOnInit(): void {
    this.reviewForm = this.fb.group({
      profileGuid: ['', Validators.required],
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
      text: ['', [Validators.required, Validators.maxLength(2000)]]
    });

    this.loadAllReviews();
  }

  loadAllReviews(): void {
    this.reviewsLoading = true;

    this.commentService.getPublicReviews(50).subscribe({
      next: (data: PublicCommentDto[]) => {
        this.reviews = data ?? [];
        this.reviewsLoading = false;
      },
      error: () => {
        this.reviewsLoading = false;
      }
    });
  }

  setRating(star: number): void {
    this.reviewForm.patchValue({ rating: star });
  }



  getStars(rating?: number): string {
    const valid = Math.max(1, Math.min(5, Math.round(rating || 5)));
    return '★'.repeat(valid) + '☆'.repeat(5 - valid);
  }

  getUserInitial(name?: string): string {
    return name?.trim() ? name.trim().charAt(0) : 'م';
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';

    const date = new Date(dateStr);
    return Number.isNaN(date.getTime())
      ? dateStr
      : date.toLocaleDateString('fa-IR');
  }

  submitReview(): void {
  this.submitSuccessMessage = '';
  this.submitErrorMessage = '';

  if (this.reviewForm.invalid || this.isSubmitting) {
    this.reviewForm.markAllAsTouched();
    return;
  }

  const formValue = this.reviewForm.getRawValue();

  const payload: CreateCommentDto = {
    profileGuid: formValue.profileGuid,
    rating: formValue.rating,
    text: formValue.text.trim()
  };

  this.isSubmitting = true;

  this.commentService.create(payload).subscribe({
    next: () => {
      this.isSubmitting = false;
      this.submitSuccessMessage = 'نظر شما با موفقیت ثبت شد و پس از تأیید منتشر خواهد شد.';
      this.reviewForm.reset({
        profileGuid: '',
        rating: 5,
        text: ''
      });
    },
    error: (err: HttpErrorResponse) => {
      this.isSubmitting = false;

      if (err.status === 401) {
        this.submitErrorMessage = 'برای ثبت نظر ابتدا باید وارد حساب کاربری خود شوید.';
        // در صورت نیاز به هدایت خودکار:
        // this.router.navigate(['/auth/login']);
      } else if (err.status === 403) {
        this.submitErrorMessage =
          err.error?.message ||
          'ثبت نظر تنها برای بیمارانی امکان‌پذیر است که نزد این پزشک ویزیت انجام داده باشند.';
      } else {
        this.submitErrorMessage =
          err.error?.message || 'خطا در برقراری ارتباط با سرور. لطفاً دوباره تلاش کنید.';
      }
    }
  });
}
}
