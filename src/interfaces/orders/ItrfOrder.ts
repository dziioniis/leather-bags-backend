import { ItrfProductType } from '../products/ItrfProducts';

export type ItrfConfOrderBody = {
  amount: string;
  deliveryInformation: ItrfDeliveryInformation;
  productsInformation: ItrfProductsInformation[];
  clientId?: string;
  paymentMethod: '' | 'mono';
  promoCode?: string;
};

export type ItrfConfOrderBodyMonoCheckout = {
  amount: string;
  productsInformation: ItrfProductsInformation[];
  clientId?: string;
  promoCode?: string;
};

export interface ItrfAddressInfo {
  country?: string;
  city: {
    name: string;
    ref: string;
    mainDescription?: string;
  };
  area?: {
    name: string;
    ref: string;
  };
  department?: {
    name: string;
    ref: string;
    warehouseIndex: string;
    warehouseId: string;
  };
  address?: {
    street: {
      name: string;
      ref: string;
    };
    houseNumber: string;
    flatNumber: string;
  };
}

export type ItrfDeliveryInformation = {
  firstName: string;
  lastName: string;
  middleName?: string;
  phone: string;
  email: string | null;
  address: ItrfAddressInfo | string;
  notes: string;
};

export type ItrfProductsInformation = {
  id: string;
  name: string;
  price: string;
  quantity: string;
  details: string;
  weight: number;
  type: ItrfProductType;
  stockQuantity: number;
  participateInPromotion: boolean;
  promoCode?: string;
  sizeAndQuantity?: { [key: string]: number };
  discount?: string;
  image?: string;
  drinks?: ItrfProductsInformation[];
  freeShipping?: boolean;
};

export type OrderStatuses =
  | 'completed'
  | 'in_processing'
  | 'draft'
  | 'archived';

export type ItrfWebhookBody = {
  event: string; // 'items.update' = the reason for triggering the hook;
  accountability: {
    user: string; // '90b45ba7-bbd5-414e-abe4-29aaffa22b4e',
    role: string; // 'c34f8c8e-a627-49c8-bd9d-b4b36a2d2105'
  };
  payload: {
    status: OrderStatuses; // 'in_progress' = status in collection;
  };
  keys: string[]; // [ '137' ] = orderId;
  collection: string; // 'orders' = collection;
};

export type ItrfOrderResults = {
  id: number;
  payLink?: string;
};
