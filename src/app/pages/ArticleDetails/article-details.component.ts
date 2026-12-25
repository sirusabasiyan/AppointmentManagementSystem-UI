import {
  Component, OnInit, OnDestroy, ChangeDetectorRef,
  ViewEncapsulation
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

import { ArticleService } from 'src/app/Core/Services/article.service';
import { PublicArticleDto } from 'src/app/models/article.model';
import { ThemeService } from 'src/app/Core/Services/theme.service';

@Component({
  selector: 'app-article-details',
  templateUrl: './article-details.component.html',
  styleUrls: [
    './article-details.component.scss',
    '../Index/index.scss'          // ← استایل مشترک هدر/فوتر/کانتینر
  ],
  encapsulation: ViewEncapsulation.None,   // ← تا سلکتورها global اعمال شوند
  standalone: false
})
export class ArticleDetailsComponent implements OnInit, OnDestroy {

  readonly apiBaseUrl = 'http://localhost:5045';

  article: PublicArticleDto | null = null;
  loading = true;
  notFound = false;

  private sub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private articleService: ArticleService,
    private title: Title,
    private meta: Meta,
    public themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe(params => {
      const slug = params.get('slug') ?? '';
      this.loadArticle(slug);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private loadArticle(slug: string): void {
    this.loading = true;
    this.notFound = false;
    this.article = null;

    const svc: any = this.articleService;

    // اگر متد اختصاصی در ArticleService داری از آن استفاده کن
    const request$ = typeof svc.getPublicArticleBySlug === 'function'
      ? svc.getPublicArticleBySlug(slug)
      : svc.getPublicArticles(50).pipe(
          map((list: PublicArticleDto[]) =>
            (list ?? []).find(a => a.slug === slug) ?? null
          )
        );

    request$.subscribe({
      next: (article: PublicArticleDto | null) => {
        this.article = article;
        this.loading = false;
        this.notFound = !article;

        if (article) {
          this.applySeo(article);
        }

        this.cdr.detectChanges();
      },
      error: () => {
        this.article = null;
        this.loading = false;
        this.notFound = true;
        this.cdr.detectChanges();
      }
    });
  }

  private applySeo(article: PublicArticleDto): void {
    const pageTitle = `${article.title} | مجله پزشکی مدیککر`;
    const description = article.summary || article.title || '';

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'article' });

    if (article.coverImageUrl) {
      this.meta.updateTag({
        property: 'og:image',
        content: this.getArticleCoverUrl(article.coverImageUrl)
      });
    }

    // آدرس canonical
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = window.location.origin + '/articles/' + article.slug;
  }

  getArticleCoverUrl(coverImageUrl?: string | null): string {
    if (!coverImageUrl) {
      return 'assets/medic-care/images/placeholder.jpg';
    }
    return coverImageUrl.startsWith('http')
      ? coverImageUrl
      : `${this.apiBaseUrl}${coverImageUrl}`;
  }

  formatArticleDate(value: string): string {
    if (!value) return '';
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: '2-digit'
    }).format(new Date(value));
  }

  getArticleContent(article: PublicArticleDto): string {
  const a = article as any;
  return a.content ?? a.contentHtml ?? a.body ?? a.fullText ?? a.text ?? a.description ?? a.summary ?? '';
}

}
