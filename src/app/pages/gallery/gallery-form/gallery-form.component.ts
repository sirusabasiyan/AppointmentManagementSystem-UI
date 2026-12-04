import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';

import { NgForm } from '@angular/forms';
import { Observable, switchMap } from 'rxjs';

import {
  GalleryDetailDto,
  SaveGalleryDto
} from '../../../models/gallery.model';

import { GalleryService } from '../../../Core/Services/gallery.service';

interface GallerySelectedImageFile {
  file: File;
  previewUrl: string;
}

@Component({
  selector: 'app-gallery-form',
  templateUrl: './gallery-form.component.html',
  styleUrls: ['./gallery-form.component.scss'],
  standalone: false
})
export class GalleryFormComponent implements OnChanges {
  @Input() gallery?: GalleryDetailDto | null;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() categories: { guid: string; title: string }[] = [];

  @Output() saved = new EventEmitter<'create' | 'edit'>();
  @Output() operationError = new EventEmitter<string>();

  model: SaveGalleryDto = this.getInitialModel();

  existingImageUrls: string[] = [];
  selectedImageFiles: GallerySelectedImageFile[] = [];

  isSubmitting = false;

  readonly modalId = 'galleryModal';
  readonly closeBtnId = 'closeGalleryModalBtn';

  constructor(private galleryService: GalleryService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['gallery'] && this.gallery && this.mode === 'edit') {
      this.setEditModel(this.gallery);
      return;
    }

    if (this.mode === 'create') {
      this.resetModel();
    }
  }

  private getInitialModel(): SaveGalleryDto {
    return {
      title: '',
      categoryGuid: '',
      description: '',
      beforeImageUrl: '',
      imageAlt: '',
      displayOrder: 0,
      isActive: true,
      imageUrls: []
    };
  }

  private setEditModel(gallery: GalleryDetailDto): void {
    this.model = {
      title: gallery.title || '',
      categoryGuid: gallery.categoryGuid || '',
      description: gallery.description || '',
      beforeImageUrl: gallery.beforeImageUrl || '',
      imageAlt: gallery.imageAlt || '',
      displayOrder: gallery.displayOrder || 0,
      isActive: gallery.isActive ?? true,
      imageUrls: gallery.images?.map(image => image.imageUrl) ?? []
    };

    this.existingImageUrls = [...this.model.imageUrls];
    this.clearSelectedFiles();
  }

  resetModel(): void {
    this.clearSelectedFiles();

    this.model = this.getInitialModel();

    if (this.categories.length > 0) {
      this.model.categoryGuid = this.categories[0].guid;
    }

    this.existingImageUrls = [];
    this.isSubmitting = false;
  }

  openForCreate(): void {
    this.mode = 'create';
    this.gallery = null;
    this.resetModel();
  }

  openForEdit(gallery: GalleryDetailDto): void {
    this.mode = 'edit';
    this.gallery = gallery;
    this.setEditModel(gallery);
  }

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  get modalTitle(): string {
    return this.isEditMode
      ? 'ویرایش نمونه‌کار'
      : 'ثبت نمونه‌کار جدید';
  }

  get submitText(): string {
    return this.isEditMode
      ? 'ثبت تغییرات'
      : 'ثبت نمونه‌کار';
  }

  get totalImagesCount(): number {
    return this.existingImageUrls.length + this.selectedImageFiles.length;
  }

  get canAddMoreImages(): boolean {
    return this.totalImagesCount < 10;
  }

  getExistingImageUrl(imageUrl: string): string {
    return this.galleryService.getImageUrl(imageUrl);
  }

  onImageFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    if (files.length === 0) {
      return;
    }

    const remainingSlots = 10 - this.totalImagesCount;

    if (remainingSlots <= 0) {
      this.emitError('حداکثر می‌توانید ۱۰ تصویر اضافه کنید.');
      input.value = '';
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);

    const invalidFile = selectedFiles.find(
      file => !file.type.startsWith('image/')
    );

    if (invalidFile) {
      this.emitError('لطفاً فقط فایل تصویری انتخاب کنید.');
      input.value = '';
      return;
    }

    const selectedItems = selectedFiles.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file)
    }));

    this.selectedImageFiles = [
      ...this.selectedImageFiles,
      ...selectedItems
    ];

    if (files.length > remainingSlots) {
      this.emitError(
        'به‌دلیل محدودیت ۱۰ تصویر، فقط بخشی از فایل‌ها اضافه شد.'
      );
    }

    input.value = '';
  }

  removeExistingImage(index: number): void {
    this.existingImageUrls = this.existingImageUrls.filter(
      (_, imageIndex) => imageIndex !== index
    );

    this.model.imageUrls = [...this.existingImageUrls];
  }

  removeSelectedImage(index: number): void {
    const selectedImage = this.selectedImageFiles[index];

    if (selectedImage?.previewUrl) {
      URL.revokeObjectURL(selectedImage.previewUrl);
    }

    this.selectedImageFiles = this.selectedImageFiles.filter(
      (_, imageIndex) => imageIndex !== index
    );
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    const requestModel: SaveGalleryDto = {
      ...this.model,
      title: this.model.title.trim(),
      description: this.normalizeText(this.model.description),
      beforeImageUrl: this.normalizeText(this.model.beforeImageUrl),
      imageAlt: this.normalizeText(this.model.imageAlt),
      imageUrls: [...this.existingImageUrls]
    };

    const isEdit = this.mode === 'edit' && !!this.gallery?.guid;

    const saveRequest$: Observable<any> = isEdit
      ? this.galleryService.update(this.gallery!.guid, requestModel)
      : this.galleryService.create(requestModel);

    saveRequest$
      .pipe(
        switchMap((response: any) => {
          const galleryId = isEdit
            ? this.gallery!.guid
            : response.data.guid;

          const files = this.selectedImageFiles.map(item => item.file);

          if (files.length === 0) {
            return new Observable<any>(subscriber => {
              subscriber.next(response);
              subscriber.complete();
            });
          }

          return this.galleryService.uploadImages(galleryId, files);
        })
      )
      .subscribe({
        next: () => {
          this.isSubmitting = false;

          const savedMode = this.mode;

          this.closeModal();

          if (savedMode === 'create') {
            form.resetForm();
            this.resetModel();
          } else {
            this.clearSelectedFiles();
          }

          this.saved.emit(savedMode);
        },
        error: err => {
          this.isSubmitting = false;
          this.operationError.emit(
            this.extractErrorMessage(err)
          );
        }
      });
  }

  private normalizeText(value?: string | null): string | null {
    const text = value?.trim();
    return text ? text : null;
  }

  private extractErrorMessage(err: any): string {
    if (err?.error?.errors) {
      const messages = Object.values(err.error.errors)
        .flat()
        .filter(Boolean) as string[];

      if (messages.length > 0) {
        return messages.join('\n');
      }
    }

    if (
      typeof err?.error?.message === 'string' &&
      err.error.message.trim()
    ) {
      return err.error.message.trim();
    }

    return 'خطایی در ثبت اطلاعات رخ داد.';
  }

  private emitError(message: string): void {
    this.operationError.emit(message);
  }

  private clearSelectedFiles(): void {
    for (const item of this.selectedImageFiles) {
      URL.revokeObjectURL(item.previewUrl);
    }

    this.selectedImageFiles = [];
  }

  private closeModal(): void {
    const button = document.getElementById(this.closeBtnId);

    if (button) {
      button.click();
    }
  }
}
