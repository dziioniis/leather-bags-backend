export interface TypedDataResponse<T> {
  results?: T;
  message?: T;
}

export type ItrfStandardTblStatus = 'published' | 'draft' | 'archived';
