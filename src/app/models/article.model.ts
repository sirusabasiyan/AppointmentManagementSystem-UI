export interface ArticleListItemDto {
  guid: string;
  title: string;
  slug: string;
  summary?: string;
  coverImageUrl?: string;
  categoryTitle?: string;
  created: string;
  publishedAt?: string;
  isHidden: boolean;
}

export interface ArticleDetailDto extends ArticleListItemDto {
  profileGuid: string;
  categoryGuid?: string;
  content: string;
  coverImageAlt?: string;
}

export interface SaveArticleDto {
  title: string;
  categoryGuid?: string;
  summary?: string;
  content?: string;
  coverImageAlt?: string;
}

export interface PublicArticleDto {
  guid: string;
  title: string;
  slug: string;
  summary?: string;
  coverImageUrl?: string;
  coverImageAlt?: string;
  categoryTitle?: string;
  publishedAt: string;
}
