export interface CommentDto {
  guid: string;
  profileGuid: string;
  userGuid: string;
  authorName: string;
  parentCommentGuid?: string;
  text: string;
  rating?: number;
  statusGuid: string;
  statusGKey: number;
  statusTitle: string;
  isProviderReply: boolean;
  created: string;
  replies: CommentDto[];
}

export interface CreateCommentDto {
  profileGuid: string;
  parentCommentGuid?: string;
  text: string;
  rating?: number;
}

export interface UpdateCommentStatusDto {
  statusGKey: number;
}

export interface PublicCommentDto {
  guid: string;
  text: string;
  rating: number;
  userFullName?: string;
  doctorTitle?: string;
  created: string;
  doctorReplyText?: string;
  doctorReplyCreated?: string;
}


