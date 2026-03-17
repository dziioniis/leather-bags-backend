export type DirectusCollectionTypes =
  | 'products'
  | 'coffee_details'
  | 'accessories_details'
  | 'merch_details'
  | 'black_fox_details';

export interface IProductUpdateInterface {
  event: 'items.update' | 'items.create' | 'items.delete';
  keys: string[];
  payload: {
    status?: 'archived' | 'published';
    product_id?: number;
  };
  collection: DirectusCollectionTypes;
}
