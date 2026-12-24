import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { ProfessionService } from '../../../Core/Services/profession.service';
import {
  ProfessionDetailDto,
  SaveProfessionDto
} from '../../../models/profession.model';

type ProfessionFormMode = 'create' | 'edit';

interface ProfessionFormModel {
  title: string;
  durationMinutes: number | null;
  price: number | null;
  isActive: boolean;
}

@Component({
  selector: 'app-profession-form',
  templateUrl: './profession-form.component.html',
  styleUrls: ['./profession-form.component.scss'],
  standalone: false
})
export class ProfessionFormComponent {
  @Input() profileGuid = '';
  @Input() modalId = 'professionModal';

  @Output() saved = new EventEmitter<ProfessionFormMode>();
  @Output() operationError = new EventEmitter<string>();

  @ViewChild('professionForm') formDirective?: NgForm;
  @ViewChild('openModalButton') openModalButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('closeModalButton') closeModalButton?: ElementRef<HTMLButtonElement>;

  readonly maxPrice = 999999999999;

  isSubmitting = false;
  mode: ProfessionFormMode = 'create';
  model = this.getInitialModel();

  // فیلدهای نگه‌دارنده متن نمایشی فرم
  displayPrice: string = '';
  displayDuration: string = '';

  private professionId: string | null = null;

  constructor(private professionService: ProfessionService) {}

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  openForCreate(): void {
    this.mode = 'create';
    this.professionId = null;
    this.displayPrice = '';
    this.displayDuration = '';
    this.showModal(this.getInitialModel());
  }

  openForEdit(profession: ProfessionDetailDto): void {
    this.mode = 'edit';
    this.professionId = profession.guid;

    this.displayPrice =
      profession.price !== null && profession.price !== undefined
        ? this.formatThousand(profession.price.toString())
        : '';

    this.displayDuration =
      profession.durationMinutes !== null && profession.durationMinutes !== undefined
        ? profession.durationMinutes.toString()
        : '';

    this.showModal({
      title: profession.title,
      durationMinutes: profession.durationMinutes,
      price: profession.price,
      isActive: profession.isActive
    });
  }

  // مسدودسازی کاراکترهای غیرعددی هنگام تایپ
  onlyNumbers(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    // کلیدهای کنترلی Backspace, Tab, Enter, Delete, فلش‌ها
    if (
      charCode === 8 ||
      charCode === 9 ||
      charCode === 13 ||
      charCode === 46 ||
      (charCode >= 37 && charCode <= 40)
    ) {
      return true;
    }
    // فقط ارقام 0 تا 9
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  // رویداد ورودی مدت زمان (پشتیبانی از ارقام فارسی و Paste)
  onDurationInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleanDigits = this.toEnglishDigits(input.value).replace(/\D/g, '');
    this.displayDuration = cleanDigits;
    input.value = cleanDigits;
    this.model.durationMinutes = cleanDigits ? parseInt(cleanDigits, 10) : null;
  }

  // رویداد ورودی تعرفه (جداسازی ۳ رقمی خودکار و ذخیره عدد خالص در مدل)
  onPriceInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleanDigits = this.toEnglishDigits(input.value).replace(/\D/g, '');

    if (!cleanDigits) {
      this.displayPrice = '';
      this.model.price = null;
      input.value = '';
      return;
    }

    const numericVal = parseInt(cleanDigits, 10);
    this.model.price = isNaN(numericVal) ? null : numericVal;

    // فرمت ۳ رقمی
    this.displayPrice = this.formatThousand(cleanDigits);
    input.value = this.displayPrice;
  }

  // متد تفکیک ۳ رقم ۳ رقم
  private formatThousand(val: string): string {
    return val.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // متد نرمال‌سازی ارقام فارسی و عربی به انگلیسی
  private toEnglishDigits(str: string): string {
    if (!str) return '';
    return str
      .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString())
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString());
  }

  submit(form: NgForm): void {
    if (!form.valid || this.isSubmitting) return;

    if (!this.profileGuid) {
      this.operationError.emit('شناسه پروفایل نامعتبر است.');
      return;
    }

    const mode = this.mode;
    const id = this.professionId;

    if (mode === 'edit' && !id) {
      this.operationError.emit('شناسه خدمت برای ویرایش یافت نشد.');
      return;
    }

    const title = this.model.title.trim();
    const { durationMinutes, price, isActive } = this.model;

    if (!title) {
      this.operationError.emit('عنوان خدمت الزامی است.');
      return;
    }

    if (
      durationMinutes === null ||
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 1440
    ) {
      this.operationError.emit('مدت زمان باید عدد صحیح بین ۱ تا ۱۴۴۰ دقیقه باشد.');
      return;
    }

    if (
      price === null ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > this.maxPrice
    ) {
      this.operationError.emit('تعرفه معتبر نیست؛ مبلغ را به درستی وارد کنید.');
      return;
    }

    const payload: SaveProfessionDto = {
      title,
      durationMinutes,
      price,
      isActive
    };

    this.isSubmitting = true;

    const request$ =
      mode === 'edit' && id
        ? this.professionService.update(this.profileGuid, id, payload)
        : this.professionService.create(this.profileGuid, payload);

    request$
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.closeModalButton?.nativeElement.click();
          this.saved.emit(mode);
        },
        error: (err: HttpErrorResponse) => {
          const fallback =
            mode === 'edit'
              ? 'خطایی در ویرایش خدمت رخ داد.'
              : 'خطایی در ثبت خدمت رخ داد.';

          this.operationError.emit(this.extractErrorMessage(err, fallback));
        }
      });
  }

  private showModal(model: ProfessionFormModel): void {
    this.model = model;
    this.formDirective?.resetForm({
      title: model.title,
      durationMinutes: this.displayDuration,
      priceDisplay: this.displayPrice,
      isActive: model.isActive
    });
    this.openModalButton?.nativeElement.click();
  }

  private getInitialModel(): ProfessionFormModel {
    return {
      title: '',
      durationMinutes: null,
      price: null,
      isActive: true
    };
  }

  private extractErrorMessage(err: HttpErrorResponse, fallback: string): string {
    const body = err.error;
    const errors = body?.errors as Record<string, string[]> | undefined;

    if (errors) {
      const firstMessage = Object.values(errors).find(
        messages => Array.isArray(messages) && messages.length > 0
      )?.[0];

      if (firstMessage) return firstMessage;
    }

    return typeof body?.message === 'string' ? body.message : fallback;
  }
}
