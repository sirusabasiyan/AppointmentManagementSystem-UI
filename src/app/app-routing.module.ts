// src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoleComponent } from './pages/role/role.component';
import { AppointmentTimeComponent } from './pages/AppointmentTime/AppointmentTime.component';
import { UserComponent } from './pages/user/user.component';
import { AuthComponent } from './Core/Components/auth/auth.component';
import { authGuard } from './Core/Guards/auth.guard';
import { guestGuard } from './Core/Guards/guest.guard';
import { permissionGuard } from './Core/Guards/permission.guard';
import { AppPermissions } from './Core/constants/app-permissions.constants';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { IndexComponent } from './pages/Index';
import { ProfileComponent } from './pages/Profile/profile.component';
import { ArticleCategoryComponent } from './pages/ArticleCategory/article-category.component';
import { ArticleComponent } from './pages/Article/article.component';
import { GalleryComponent } from './pages/gallery/gallery.component';
import { GalleryCategoryComponent } from './pages/GalleryCategory/gallery-category.component';
import { CommentComponent } from './pages/Comment/comment.component';
import { ProfessionComponent } from './pages/Profession/profession.component';
import { AppointmentSlotComponent } from './pages/AppointmentSlot/appointment-slot.component';
import { AppointmentComponent } from './pages/Appointment/appointment.component';
import { ArticleDetailsComponent } from './pages/ArticleDetails/article-details.component';

const routes: Routes = [
  // صفحه لاگین (بدون گارد برای مهمان)
  { path: 'login', component: AuthComponent, canActivate: [guestGuard] },

    // صفحه اصلی سایت (بدون سایدبار ادمین)
  { path: 'index', component: IndexComponent },

  { 
    path: 'articles/:slug', component: ArticleDetailsComponent
  },


  // مسیرهای محافظت‌شده پنل ادمین
  {
    path: 'admin',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Dashboard.View }
      },
      {
        path: 'AppointmentTime',
        component: AppointmentTimeComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Appointments.View }
      },
      {
        path: 'role',
        component: RoleComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Roles.View }
      },
      {
        path: 'user',
        component: UserComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Users.View }
      },
      {
        path: 'my-profile',
        component: ProfileComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Profile.View }
      },
      {
        path: 'ArticleCategory',
        component: ArticleCategoryComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.ArticleCategories.View }
      },
      {
        path: 'Article',
        component: ArticleComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Articles.View }
      },

      {
        path: 'Gallery',
        component: GalleryComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Galleries.View }
      },

      {
        path: 'GalleryCategory',
        component: GalleryCategoryComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Galleries.View }
      },

      {
        path: 'Comment',
        component: CommentComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Comments.View }
      },

      {
        path: 'Profession',
        component: ProfessionComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Professions.View }
      },

      {
        path: 'AppointmentSlot',
        component: AppointmentSlotComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.AppointmentSlots.View }
      },

      {
        path: 'Appointment',
        component: AppointmentComponent,
        canActivate: [permissionGuard],
        data: { permission: AppPermissions.Appointments.View }
      },




      // اگر کاربر آدرس /admin را به تنهایی در مرورگر زد:
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // صفحه اصلی سایت: مستقیماً به داشبورد هدایت شود
  { path: '', redirectTo: 'admin/dashboard', pathMatch: 'full' },

  // آدرس‌های اشتباه:
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
