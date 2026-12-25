export interface ProfessionListItemDto {
  guid: string;
  profileGuid: string;
  title: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
  created: string;
}

export type ProfessionDetailDto = ProfessionListItemDto;

export interface SaveProfessionDto {
  title: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

export interface ProfessionMessageResponse {
  message: string;
}

export interface CreateProfessionResponse extends ProfessionMessageResponse {
  id: string;
}

export interface PublicProfessionDto {
  guid: string;
  profileGuid: string;
  title: string;
  durationMinutes: number;
  price: number;
}
