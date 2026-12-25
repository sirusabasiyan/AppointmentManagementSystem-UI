import {
  Component, AfterViewInit, ViewEncapsulation, ViewChild,
  OnInit, OnDestroy, ChangeDetectorRef, NgZone,
  ElementRef,
  HostListener
} from '@angular/core';
import { Observable } from 'rxjs';

import { AuthService, CurrentUser } from 'src/app/Core/Services/auth.service';
import { ThemeService } from 'src/app/Core/Services/theme.service';
import { UserService } from 'src/app/Core/Services/user.service';
import { ProfileService } from 'src/app/Core/Services/profile.service';
import { ProfileDto } from 'src/app/models/profile.model';
import { UserFormComponent } from 'src/app/pages/user/UserFormComponent/user-form.component';
import { PublicProfessionDto } from 'src/app/models/profession.model';
import { ProfessionService } from 'src/app/Core/Services/profession.service';
import { PublicArticleDto } from 'src/app/models/article.model';
import { ArticleService } from 'src/app/Core/Services/article.service';
import { PublicGalleryDto } from 'src/app/models/gallery.model';
import { GalleryService } from 'src/app/Core/Services/gallery.service';
import { PublicCommentDto } from 'src/app/models/comment.model';
import { CommentService } from 'src/app/Core/Services/comment.service';
import { HttpClient } from '@angular/common/http';
import { BookingFormComponent } from './BookingForm/booking-form.component';

export interface GalleryImageItem {
  imageUrl: string;
  imageAlt?: string;
  title?: string;
}


declare const bootstrap: any;

@Component({
  selector: 'app-index',
  templateUrl: './index.html',
  styleUrls: [
    '../../../assets/medic-care/css/bootstrap.min.css',
    '../../../assets/medic-care/css/bootstrap-icons.css',
    '../../../assets/medic-care/css/owl.carousel.min.css',
    '../../../assets/medic-care/css/owl.theme.default.min.css',
    '../../../assets/medic-care/css/templatemo-medic-care.css',
    './index.css'
  ],
  encapsulation: ViewEncapsulation.None,
  standalone: false
})
export class IndexComponent implements OnInit, AfterViewInit, OnDestroy {

  currentUser$: Observable<CurrentUser | null>;

  doctors: ProfileDto[] = [];
  /** پزشکانی که وارد اسلایدر هیرو میشوند */
  heroDoctors: ProfileDto[] = [];
  doctorsLoading = true;

  readonly apiBaseUrl = 'http://localhost:5045';

  services: PublicProfessionDto[] = [];
  servicesLoading = true;

  articles: PublicArticleDto[] = [];
  articlesLoading = true;

  galleries: PublicGalleryDto[] = [];
  galleriesLoading = true;

  reviews: PublicCommentDto[] = [];
  reviewsLoading = true;

  // --- تنظیمات اسلایدر پزشکان هیرو ---
  currentHeroIndex = 0;
  readonly heroSlideDuration = 5000; // ۵ ثانیه

  private heroIntervalId: any = null;
  private heroPausedByHover = false;
  private heroPausedByTab = false;

  selectedDoctor: ProfileDto | null = null;

  private doctorDetailsModal: any = null;


  private readonly visibilityHandler = () => {
    if (document.hidden) {
      this.heroPausedByTab = true;
      this.stopHeroTimer();
    } else {
      this.heroPausedByTab = false;
      if (!this.heroPausedByHover) {
        this.startHeroTimer();
      }
    }
  };

  @ViewChild('profileForm') profileForm!: UserFormComponent;
  @ViewChild('articlesTrack') articlesTrack!: ElementRef<HTMLElement>;
  @ViewChild('galleriesTrack') galleriesTrack!: ElementRef<HTMLElement>;
  // @ViewChild('articlesTrack')
  // articlesTrack?: ElementRef<HTMLElement>;
  @ViewChild(BookingFormComponent) bookingForm?: BookingFormComponent;


constructor(
  public themeService: ThemeService,
  private authService: AuthService,
  private userService: UserService,
  private profileService: ProfileService,
  private professionService: ProfessionService,
  private articleService: ArticleService,
  private galleryService: GalleryService,
  private commentService: CommentService,
  private cdr: ChangeDetectorRef,
  private ngZone: NgZone,
  private http: HttpClient          // ← اضافه شد
) {
  this.currentUser$ = this.authService.currentUser$;
}


  ngOnInit(): void {
    this.loadDoctors();
    this.loadServices();
    this.loadArticles();
    this.loadGalleries();
    this.loadReviews();

    document.addEventListener('visibilitychange', this.visibilityHandler);
  }

  ngAfterViewInit(): void {
    const scripts = [
      'assets/medic-care/js/jquery.min.js',
      'assets/medic-care/js/bootstrap.bundle.min.js',
      'assets/medic-care/js/owl.carousel.min.js',
      'assets/medic-care/js/scrollspy.min.js',
      'assets/medic-care/js/custom.js'
    ];

    scripts.forEach(src => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        document.body.appendChild(script);
      }
    });

    // اطمینان از اجرای تایمر بعد از رندر کامل
    setTimeout(() => {
      this.cdr.detectChanges();
      this.startHeroTimer();
    });
  }

  ngOnDestroy(): void {
    this.stopHeroTimer();
    document.removeEventListener('visibilitychange', this.visibilityHandler);
  }

  // =====================================================
  //  اسلایدر پزشکان هیرو (تعویض هر ۵ ثانیه + زوم آرام)
  // =====================================================

  /** شروع تایمر (اگر کاربر روی تصویر نیست و تب مخفی نیست) */
  startHeroSlider(): void {
    if (this.heroDoctors.length <= 1) return;
    if (this.heroPausedByHover || this.heroPausedByTab) return;
    this.startHeroTimer();
  }

  /** با ورود موس روی تصویر متوقف میشود */
  pauseHeroSlider(): void {
    this.heroPausedByHover = true;
    this.stopHeroTimer();
  }

  /** با خروج موس، تایمر از نو شروع میشود */
  resumeHeroSlider(): void {
    this.heroPausedByHover = false;
    this.startHeroTimer();
  }

  nextHeroSlide(): void {
  const total = this.heroDoctors.length;
  if (total < 2) return;
  this.currentHeroIndex = (this.currentHeroIndex + 1) % total;
  console.log('[HeroSlider] slide ->', this.currentHeroIndex);
  this.cdr.detectChanges();
}


  prevHeroSlide(): void {
    const total = this.heroDoctors.length;
    if (total < 2) return;
    this.currentHeroIndex = (this.currentHeroIndex - 1 + total) % total;
    this.cdr.detectChanges();
  }

  goToHeroSlide(index: number): void {
    if (index < 0 || index >= this.heroDoctors.length) return;
    this.currentHeroIndex = index;
    this.cdr.detectChanges();
    this.startHeroTimer(); // ریست زمانسنج بعد از کلیک دستی
  }

  private startHeroTimer(): void {
    this.stopHeroTimer();

    if (this.heroDoctors.length <= 1) {
      return;
    }
    if (this.heroPausedByHover || this.heroPausedByTab) return;


    this.ngZone.runOutsideAngular(() => {
      this.heroIntervalId = setInterval(() => {
        this.ngZone.run(() => {
          this.nextHeroSlide();
        });
      }, this.heroSlideDuration);
    });
  }

  private stopHeroTimer(): void {
    if (this.heroIntervalId) {
      clearInterval(this.heroIntervalId);
      this.heroIntervalId = null;
    }
  }

  // =====================================================
  //  بارگذاری دادهها
  // =====================================================

  loadDoctors(): void {
    this.doctorsLoading = true;

    this.profileService.getDoctors().subscribe({
      next: (data) => {
        this.doctors = data ?? [];
        this.heroDoctors = this.buildHeroDoctors(this.doctors);
        this.doctorsLoading = false;
        this.currentHeroIndex = 0;

        this.cdr.detectChanges();
        this.startHeroTimer();
      },
      error: (err) => {
        this.doctors = [];
        this.heroDoctors = [];
        this.doctorsLoading = false;
        this.stopHeroTimer();
      }
    });
    console.log('Doctor list:', this.doctors);

  }

  /**
   * همه پروفایلها وارد اسلایدر میشوند:
   * اول پزشکانی که عکس دارند، بعد بقیه (که getAvatar عکس پیشفرض را میدهد).
   */
  private buildHeroDoctors(list: ProfileDto[]): ProfileDto[] {
    const withAvatar = list.filter(
      d => !!(d.avatarUrl && d.avatarUrl.trim().length > 0)
    );
    const withoutAvatar = list.filter(
      d => !(d.avatarUrl && d.avatarUrl.trim().length > 0)
    );
    return [...withAvatar, ...withoutAvatar];
  }

  loadReviews(): void {
    this.reviewsLoading = true;

    this.commentService.getPublicReviews(3).subscribe({
      next: (res) => {
        this.reviews = res ?? [];
        this.reviewsLoading = false;
      },
      error: () => {
        this.reviews = [];
        this.reviewsLoading = false;
      }
    });
  }

  loadServices(): void {
    this.servicesLoading = true;

    this.professionService.getPublicServices(9).subscribe({
      next: (services) => {
        this.services = services ?? [];
        this.servicesLoading = false;
      },
      error: () => {
        this.services = [];
        this.servicesLoading = false;
      }
    });
  }

  loadArticles(): void {
    this.articlesLoading = true;

    this.articleService.getPublicArticles(8).subscribe({
      next: (articles) => {
        this.articles = articles ?? [];
        this.articlesLoading = false;
      },
      error: () => {
        this.articles = [];
        this.articlesLoading = false;
      }
    });
  }

  loadGalleries(): void {
    this.galleriesLoading = true;

    this.galleryService.getPublicList(8).subscribe({
      next: (galleries) => {
        this.galleries = galleries ?? [];
        this.galleriesLoading = false;
      },
      error: () => {
        this.galleries = [];
        this.galleriesLoading = false;
      }
    });
  }

  // =====================================================
  //  فرمتکنندهها و کمکیها
  // =====================================================

  getStars(rating: number): string {
    const safeRating = Math.max(1, Math.min(5, rating || 5));
    return '★'.repeat(safeRating) + '☆'.repeat(5 - safeRating);
  }

  getUserInitial(name?: string): string {
    return name?.trim() ? name.trim().charAt(0) : 'م';
  }

  formatDate(value: string): string {
    if (!value) return '';
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(value));
  }

  formatArticleDate(value: string): string {
    if (!value) return '';
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(value));
  }

  getGalleryImageUrl(imageUrl?: string | null): string {
    if (!imageUrl) {
      return 'assets/medic-care/images/placeholder.jpg';
    }
    return imageUrl.startsWith('http')
      ? imageUrl
      : `${this.apiBaseUrl}${imageUrl}`;
  }

  getGalleryNumber(index: number): string {
    return (index + 1).toString().padStart(2, '0');
  }

  getArticleCoverUrl(coverImageUrl?: string): string {
    if (!coverImageUrl) {
      return 'assets/medic-care/images/placeholder.jpg';
    }
    return coverImageUrl.startsWith('http')
      ? coverImageUrl
      : `${this.apiBaseUrl}${coverImageUrl}`;
  }

  getArticleInitial(title: string): string {
    return title?.trim().charAt(0) || 'م';
  }

  formatDuration(minutes: number): string {
    if (!minutes || minutes < 1) return 'مدت زمان اعلام نشده';
    if (minutes < 60) return `${minutes} دقیقه`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return remainingMinutes === 0
      ? `${hours} ساعت`
      : `${hours} ساعت و ${remainingMinutes} دقیقه`;
  }

  formatPrice(price: number): string {
    if (!price || price <= 0) return 'تماس برای تعرفه';
    return `${price.toLocaleString('fa-IR')} تومان`;
  }

  getAvatar(avatarUrl: string | null | undefined): string {
    if (!avatarUrl) {
      return 'assets/medic-care/images/slider/portrait-successful-mid-adult-doctor-with-crossed-arms.jpg';
    }
    return avatarUrl.startsWith('http')
      ? avatarUrl
      : `${this.apiBaseUrl}${avatarUrl}`;
  }

  // =====================================================
  //  پروفایل کاربر
  // =====================================================

  onLogout(): void {
    this.authService.logout();
  }

  prepareProfile(user: CurrentUser): void {
    if (!user?.id) return;

    const modalEl = document.getElementById('indexProfileModal');
    if (!modalEl) return;

    if (this.profileForm && typeof (this.profileForm as any).patchValue === 'function') {
      (this.profileForm as any).patchValue({
        id: user.id,
        fullName: user.fullName,
        email: (user as any).email ?? '',
        phoneNumber: (user as any).phoneNumber ?? '',
        role: user.role
      });
    }

    const modal = this.createDoctorDetailsModal(modalEl);
    modal?.show();
  }

  onProfileSaved(): void {
    const modalEl = document.getElementById('indexProfileModal');
    if (modalEl) {
      bootstrap?.Modal?.getInstance(modalEl)?.hide();
    }
    this.cdr.detectChanges();
  }

  onProfileError(message: string): void {
    console.error('[Profile] خطا:', message);
  }

    // =====================================================
  //  اسکرول نرم به بخشها (با احتساب ارتفاع هدر)
  // =====================================================
  scrollToSection(sectionId: string, event?: Event): void {
    event?.preventDefault();

    const el = document.getElementById(sectionId);
    if (!el) return;

    const header = document.querySelector('.medic-header') as HTMLElement | null;
    const headerHeight = header ? header.getBoundingClientRect().height : 0;

    const top =
      el.getBoundingClientRect().top +
      window.pageYOffset -
      headerHeight -
      16; // کمی فاصله اضافه

    window.scrollTo({ top, behavior: 'smooth' });

    // آدرس مرورگر را بدون رفرش بهروز کن
    if (history.replaceState) {
      history.replaceState(null, '', `#${sectionId}`);
    }
  }



openDoctorDetails(doctor: ProfileDto): void {
  if (!doctor) {
    return;
  }

  this.selectedDoctor = doctor;

  /*
   * چون مودال داخل @if قرار دارد، بعد از تغییر selectedDoctor
   * باید اجازه بدهیم Angular ابتدا مودال را در DOM ایجاد کند.
   */
  this.cdr.detectChanges();

  setTimeout(() => {
    const modalElement = document.getElementById('doctorDetailsModal');

    if (!modalElement) {
      return;
    }

    this.doctorDetailsModal = this.createDoctorDetailsModal(modalElement);

    if (!this.doctorDetailsModal) {
      return;
    }

    this.doctorDetailsModal.show();
  });
}

closeDoctorDetails(): void {
  if (this.doctorDetailsModal) {
    this.doctorDetailsModal.hide();
    return;
  }

  const modalElement = document.getElementById('doctorDetailsModal');

  if (!modalElement) {
    return;
  }

  const modal = this.createDoctorDetailsModal(modalElement);
  modal?.hide();
}

bookAppointmentFromDoctorDetails(event: Event): void {
  event.preventDefault();

  const doctor = this.selectedDoctor;
  if (!doctor) return;

  this.closeDoctorDetails();

  setTimeout(() => {
    this.scrollToSection('booking');
    this.bookingForm?.selectDoctor(doctor.guid);
  }, 350);
}

private createDoctorDetailsModal(
  modalElement: HTMLElement
): any | null {
  const bootstrapObject = (window as any).bootstrap;

  if (!bootstrapObject?.Modal) {
    return null;
  }

  /*
   * Bootstrap 5.2 به بعد
   */
  if (
    typeof bootstrapObject.Modal.getOrCreateInstance === 'function'
  ) {
    return bootstrapObject.Modal.getOrCreateInstance(modalElement);
  }

  /*
   * Bootstrap 5.0 و 5.1
   */
  if (
    typeof bootstrapObject.Modal.getInstance === 'function'
  ) {
    return (
      bootstrapObject.Modal.getInstance(modalElement) ??
      new bootstrapObject.Modal(modalElement)
    );
  }

  /*
   * برخی نسخه‌ها فقط Constructor را دارند
   */
  if (typeof bootstrapObject.Modal === 'function') {
    return new bootstrapObject.Modal(modalElement);
  }

  return null;
}

scrollArticles(direction: 1 | -1): void {
  const track = this.articlesTrack?.nativeElement;
  if (!track) return;

  const maxScroll = track.scrollWidth - track.clientWidth;
  if (maxScroll <= 1) return;                       // چیزی برای اسکرول نیست

  const card = track.querySelector('.article-card') as HTMLElement | null;
  const gap = 24;
  const step = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.85;
  const isRtl = getComputedStyle(track).direction === 'rtl';

  track.scrollBy({
    left: (isRtl ? -1 : 1) * direction * step,
    behavior: 'smooth'
  });
}

scrollGalleries(direction: 1 | -1): void {
  const el = this.galleriesTrack?.nativeElement;
  if (!el) return;

  const step = Math.max(el.clientWidth * 0.8, 300);
  const maxScroll = el.scrollWidth - el.clientWidth;
  if (maxScroll <= 0) return;

  // در RTL مقدار scrollLeft منفی است؛ برای همین علامت برعکس میشود
  el.scrollBy({ left: -direction * step, behavior: 'smooth' });
}

  // --- مودال تصاویر نمونهکار ها و لایتباکس ---
  galleryModalOpen = false;
  galleryModalGallery: PublicGalleryDto | null = null;
  galleryModalImages: GalleryImageItem[] = [];

  lightboxOpen = false;
  lightboxIndex = 0;

  get currentLightboxImage(): GalleryImageItem | null {
    return this.galleryModalImages[this.lightboxIndex] ?? null;
  }

/** باز کردن مودال با همهٔ عکسهای یک نمونهکار */
openGalleryImages(gallery: PublicGalleryDto): void {
  if (!gallery) return;

  // برای دیدنِ ساختار واقعی DTO در Console مرورگر
  console.log('[GalleryModal] gallery (list item) =', gallery);

  this.galleryModalGallery = gallery;
  this.galleryModalImages = this.normalizeGalleryImages(gallery);
  this.galleryModalOpen = true;
  this.lightboxOpen = false;
  this.lightboxIndex = 0;
  this.lockBodyScroll();

  // تلاش برای آوردن همهٔ عکسها از سرویس
  this.loadGalleryImagesFromApi(gallery);
}

/**
 * گرفتن جزئیات کامل نمونهکار از API.
 * نام متد سرویس ممکن است متفاوت باشد؛ چند حالت رایج امتحان میشود.
 */
private loadGalleryImagesFromApi(gallery: PublicGalleryDto): void {
  const svc: any = this.galleryService;
  const g: any = gallery;

  const id = g.guid ?? g.id ?? g.galleryGuid ?? g.slug;
  if (id === undefined || id === null) {
    console.warn('[GalleryModal] شناسه نمونهکار پیدا نشد');
    return;
  }

  const candidates = [
    'getPublicById',
    'getById',
    'getPublicDetails',
    'getDetails',
    'getPublicByGuid',
    'getByGuid',
    'getPublic',
    'get'
  ];

  let fn: Function | null = null;
  for (const name of candidates) {
    if (typeof svc?.[name] === 'function') {
      fn = svc[name].bind(svc);
      console.log('[GalleryModal] using GalleryService.' + name);
      break;
    }
  }

  if (!fn) {
    console.warn('[GalleryModal] متد جزئیات در GalleryService پیدا نشد');
    return;
  }

  const req$ = fn(id);
  if (!req$ || typeof req$.subscribe !== 'function') {
    return;
  }

  req$.subscribe({
    next: (details: any) => {
      console.log('[GalleryModal] gallery (details) =', details);

      // اگر پاسخ داخل data پیچیده شده باشد
      const payload = details?.data ?? details?.result ?? details;

      const imgs = this.normalizeGalleryImages(payload);
      if (imgs.length > this.galleryModalImages.length) {
        this.galleryModalImages = imgs;
        this.galleryModalGallery = payload ?? gallery;
        this.cdr.detectChanges();
      }
    },
    error: (err: any) => {
      console.warn('[GalleryModal] خطای دریافت جزئیات:', err);
    }
  });
}

  closeGalleryImages(): void {
    this.galleryModalOpen = false;
    this.lightboxOpen = false;
    this.lightboxIndex = 0;
    this.galleryModalGallery = null;
    this.galleryModalImages = [];
    this.unlockBodyScroll();
  }

  openLightbox(index: number): void {
    if (index < 0 || index >= this.galleryModalImages.length) return;
    this.lightboxIndex = index;
    this.lightboxOpen = true;
  }

  closeLightbox(): void {
    this.lightboxOpen = false;
  }

  nextLightbox(): void {
    const total = this.galleryModalImages.length;
    if (total < 2) return;
    this.lightboxIndex = (this.lightboxIndex + 1) % total;
  }

  prevLightbox(): void {
    const total = this.galleryModalImages.length;
    if (total < 2) return;
    this.lightboxIndex = (this.lightboxIndex - 1 + total) % total;
  }

  @HostListener('document:keydown', ['$event'])
  onGalleryKeydown(event: KeyboardEvent): void {
    if (this.lightboxOpen) {
      if (event.key === 'Escape') { this.closeLightbox(); }
      // در چیدمان راستبهچپ، فلش چپ = تصویر بعدی
      else if (event.key === 'ArrowLeft') { this.nextLightbox(); }
      else if (event.key === 'ArrowRight') { this.prevLightbox(); }
      return;
    }

    if (this.galleryModalOpen && event.key === 'Escape') {
      this.closeGalleryImages();
    }
  }

  private lockBodyScroll(): void {
    document.body.style.overflow = 'hidden';
  }

  private unlockBodyScroll(): void {
    document.body.style.overflow = '';
  }

private normalizeGalleryImages(gallery: PublicGalleryDto): GalleryImageItem[] {
  const g: any = gallery ?? {};

  const raw =
    g.images ??
    g.imageUrls ??
    g.imageList ??
    g.galleryImages ??
    g.photos ??
    g.pictures ??
    g.media ??
    g.files ??
    g.items ??
    g.gallery ??
    g.galleryItems ??
    null;

  let list: GalleryImageItem[] = [];

  if (Array.isArray(raw)) {
    list = raw
      .map((it: any) => {
        if (typeof it === 'string') {
          return { imageUrl: it } as GalleryImageItem;
        }
        return {
          imageUrl:
            it?.imageUrl ??
            it?.url ??
            it?.path ??
            it?.imagePath ??
            it?.fileUrl ??
            it?.image?.url ??
            it?.image?.imageUrl ??
            '',
          imageAlt: it?.imageAlt ?? it?.alt ?? it?.title ?? it?.image?.alt,
          title: it?.title
        } as GalleryImageItem;
      })
      .filter(x => !!x.imageUrl);
  }

  // در بعضی APIها آرایهای از رشتهها برمیگردد
  if (list.length === 0 && typeof g.imageUrls === 'string' && g.imageUrls.trim()) {
    list = g.imageUrls
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean)
      .map((u: string) => ({ imageUrl: u } as GalleryImageItem));
  }

  // fallback: فقط کاور
  if (list.length === 0 && g.imageUrl) {
    list = [{ imageUrl: g.imageUrl, imageAlt: g.imageAlt, title: g.title }];
  }

  return list.map(x => ({
    ...x,
    imageUrl: this.getGalleryImageUrl(x.imageUrl)
  }));
}

  
}
