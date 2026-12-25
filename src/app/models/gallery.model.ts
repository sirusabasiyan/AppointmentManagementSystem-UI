export interface SaveGalleryDto {
  title: string;
  categoryGuid: string;
  description?: string | null;
  beforeImageUrl?: string | null;
  imageAlt?: string | null;
  displayOrder: number;
  isActive: boolean;
  imageUrls: string[];
}

export interface GalleryListItemDto {
  guid: string;
  title: string;
  categoryTitle?: string | null;
  beforeImageUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
  created: string;
}

export interface GalleryImageItemDto {
  guid: string;
  imageUrl: string;
  displayOrder: number;
}

export interface GalleryDetailDto extends GalleryListItemDto {
  categoryGuid: string;
  description?: string | null;
  imageAlt?: string | null;
  images: GalleryImageItemDto[];
}

export interface GalleryPagedResponse {
  items: GalleryListItemDto[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface GalleryUploadResponse {
  message: string;
  images: GalleryImageItemDto[];
}

export interface PublicGalleryDto {
  guid: string;
  title: string;
  description?: string | null;
  categoryTitle?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  displayOrder: number;
}
