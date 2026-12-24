import { Component, forwardRef, Input, OnDestroy, OnInit } from '@angular/core';

import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NgPersianDatepickerModule } from 'ng-persian-datepicker';

@Component({
    selector: 'app-persian-date-picker',
    imports: [
    ReactiveFormsModule,
    NgPersianDatepickerModule
],
    templateUrl: './persian-date-picker.component.html',
    styleUrls: ['./persian-date-picker.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PersianDatePickerComponent),
            multi: true
        }
    ]
})
export class PersianDatePickerComponent implements ControlValueAccessor, OnInit, OnDestroy {
  @Input() label: string = '';
  @Input() placeholder: string = 'انتخاب تاریخ...';
  @Input() isInvalid: boolean = false;
  /** کلاس استایل‌دهی فیلد اینپوت برای یکپارچگی با بوت‌استرپ */
  @Input() inputClass: string = 'form-control py-2 text-center';

  /** کنترل داخلی؛ منبع واحد حقیقت (Single Source of Truth) برای پکیج */
  innerControl = new FormControl();

  displayValue: string = '';

  private valueSub?: Subscription;
  private onChange: (value: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnInit(): void {
    // پل بین پکیج و CVA: هر تغییری در کنترل داخلی، به فرم والد منتقل می‌شود
    this.valueSub = this.innerControl.valueChanges.subscribe((value: any) => {
      const gregorianStr = this.extractGregorian(value);

      if (gregorianStr) {
        this.displayValue = gregorianStr;
        this.onChange(gregorianStr);
      } else {
        this.displayValue = '';
        this.onChange(null);
      }
      this.onTouched();
    });
  }

  ngOnDestroy(): void {
    this.valueSub?.unsubscribe();
  }

  /** استخراج تاریخ میلادی از انواع ساختار ممکن پکیج (رشته شمسی، Date، timestamp، رشته میلادی) */
  private extractGregorian(value: any): string | null {
    if (!value) return null;

    // حالت ۱: رشته شمسی با فرمت YYYY/MM/DD (فرمت واقعی پکیج)
    if (typeof value === 'string' && /^\d{4}\/\d{1,2}\/\d{1,2}$/.test(value)) {
      const parts = value.split('/').map((p) => parseInt(p, 10));
      return this.jalaliToGregorian(parts[0], parts[1], parts[2]);
    }

    const raw = value?.detail ?? value;
    const candidate = raw?.gregorian ?? raw?.shamsi ?? raw;

    // حالت ۲: شیء Date
    if (candidate instanceof Date && !isNaN(candidate.getTime())) {
      return this.formatDate(candidate);
    }

    // حالت ۳: timestamp عددی
    if (typeof candidate === 'number') {
      return this.formatDate(new Date(candidate));
    }

    // حالت ۴: رشته میلادی (YYYY-MM-DD)
    if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(candidate)) {
      return candidate.substring(0, 10);
    }

    return null;
  }

  /** تبدیل استاندارد و دقیق تاریخ شمسی به میلادی (YYYY-MM-DD) */
  private jalaliToGregorian(j_y: number, j_m: number, j_d: number): string {
    let jy = j_y - 979;
    let jm = j_m - 1;
    let jd = j_d - 1;

    let j_day_no = 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4);
    for (let i = 0; i < jm; ++i) {
      j_day_no += (i < 6) ? 31 : 30;
    }
    j_day_no += jd;

    let g_day_no = j_day_no + 79;

    let gy = 1600 + 400 * Math.floor(g_day_no / 146097); /* 146097 = 365*400 + 400/4 - 400/100 + 400/400 */
    g_day_no = g_day_no % 146097;

    let leap = true;
    if (g_day_no >= 36525) { /* 36525 = 365*100 + 100/4 */
      g_day_no--;
      gy += 100 * Math.floor(g_day_no / 36524); /* 36524 = 365*100 + 100/4 - 100/100 */
      g_day_no = g_day_no % 36524;

      if (g_day_no >= 365) {
        g_day_no++;
      } else {
        leap = false;
      }
    }

    gy += 4 * Math.floor(g_day_no / 1461); /* 1461 = 365*4 + 4/4 */
    g_day_no %= 1461;

    if (g_day_no >= 366) {
      leap = false;
      g_day_no--;
      gy += Math.floor(g_day_no / 365);
      g_day_no = g_day_no % 365;
    }

    const g_days_in_month = [31, (leap ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let gm = 0;
    while (gm < 12 && g_day_no >= g_days_in_month[gm]) {
      g_day_no -= g_days_in_month[gm];
      gm++;
    }

    const gd = g_day_no + 1;
    const gMonth = String(gm + 1).padStart(2, '0');
    const gDay = String(gd).padStart(2, '0');

    return `${gy}-${gMonth}-${gDay}`;
  }


  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  writeValue(value: string | null): void {
    this.displayValue = value ?? '';
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    isDisabled ? this.innerControl.disable() : this.innerControl.enable();
  }
}
