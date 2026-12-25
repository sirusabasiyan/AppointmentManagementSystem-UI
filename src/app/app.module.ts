import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// PrimeNG
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';

// Interceptors
import { AuthInterceptor } from './Core/Interceptors/auth.interceptor';
import { LoadingInterceptor } from './Core/Interceptors/loading.interceptor';

// Standalone Shared Components
import { GenericTableComponent } from './shared/generic-table/generic-table.component';
import { AppDropdownComponent } from './Core/Components/app-dropdown/app-dropdown.component';
import { PersianDatePickerComponent } from './Core/Components/persian-date-picker/persian-date-picker.component';
import { LoadingComponent } from './Core/Components/Loading/loading.component';

// Core Declarations
import { NavbarComponent } from './Core/Components/navbar/navbar.component';
import { SidebarComponent } from './Core/Components/sidebar/sidebar/sidebar.component';

// Pages Declarations
import { DashboardComponent } from './pages/dashboard/dashboard';
import { IndexComponent } from './pages/Index';
import { ProfileComponent } from './pages/Profile/profile.component';

import { RoleComponent } from './pages/role/role.component';
import { RolePermissionsComponent } from './pages/role/role-permissions/role-permissions.component';
import { RoleFormComponent } from './pages/role/RoleFormComponent/role-form.component';

import { UserComponent } from './pages/user/user.component';
import { UserFormComponent } from './pages/user/UserFormComponent/user-form.component';

import { AppointmentTimeComponent } from './pages/AppointmentTime/AppointmentTime.component';
import { AppointmentTimeFormComponent } from './pages/AppointmentTime/AppointmentTimeForm/appointment-time-form.component';

import { ArticleCategoryComponent } from './pages/ArticleCategory/article-category.component';
import { ArticleCategoryFormComponent } from './pages/ArticleCategory/ArticleCategoryForm/article-category-form.component';
import { ArticleComponent } from './pages/Article/article.component';
import { ArticleFormComponent } from './pages/Article/ArticleForm/article-form.component';

import { GalleryComponent } from './pages/gallery/gallery.component';
import { GalleryFormComponent } from './pages/gallery/gallery-form/gallery-form.component';
import { GalleryCategoryComponent } from './pages/GalleryCategory/gallery-category.component';
import { GalleryCategoryFormComponent } from './pages/GalleryCategory/GalleryCategoryForm/gallery-category-form.component';
import { CommentComponent } from './pages/Comment/comment.component';
import { CommentFormComponent } from './pages/Comment/CommentForm/comment-form.component';
import { ProfessionComponent } from './pages/Profession/profession.component';
import { ProfessionFormComponent } from './pages/Profession/ProfessionForm/profession-form.component';
import { AppointmentSlotComponent } from './pages/AppointmentSlot/appointment-slot.component';
import { AppointmentSlotFormComponent } from './pages/AppointmentSlot/AppointmentSlotForm/appointment-slot-form.component';
import { AppointmentComponent } from './pages/Appointment/appointment.component';
import { AppointmentDetailModalComponent } from './pages/Appointment/AppointmentDetailModal/appointment-detail-modal.component';
import { ArticleDetailsComponent } from './pages/ArticleDetails/article-details.component';
import { BookingFormComponent } from './pages/Index/BookingForm/booking-form.component';
import { DoctorReviewsSectionComponent } from './pages/Index/ReviewForm/doctor-reviews-section.component';

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    SidebarComponent,
    DashboardComponent,
    IndexComponent,
    ProfileComponent,
    AppointmentTimeComponent,
    AppointmentTimeFormComponent,
    RoleComponent,
    RolePermissionsComponent,
    RoleFormComponent,
    UserComponent,
    UserFormComponent,
    ArticleCategoryComponent,
    ArticleCategoryFormComponent,
    ArticleComponent,
    ArticleFormComponent,
    GalleryComponent,
    GalleryFormComponent,
    GalleryCategoryComponent,
    GalleryCategoryFormComponent,
    CommentComponent,
    CommentFormComponent,
    ProfessionComponent,
    ProfessionFormComponent,
    AppointmentSlotComponent,
    AppointmentSlotFormComponent,
    AppointmentComponent,
    AppointmentDetailModalComponent,
    ArticleDetailsComponent
    // DoctorReviewsSectionComponent از اینجا برداشته شد چون standalone است
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    ToastModule,
    BrowserAnimationsModule,
    DialogModule,
    // Standalone Components:
    GenericTableComponent,
    AppDropdownComponent,
    PersianDatePickerComponent,
    LoadingComponent,
    BookingFormComponent,
    DoctorReviewsSectionComponent // <-- اینجا قرار می‌گیرد
  ],
  providers: [
    DatePipe,
    MessageService,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
    provideHttpClient(withInterceptorsFromDi())
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
