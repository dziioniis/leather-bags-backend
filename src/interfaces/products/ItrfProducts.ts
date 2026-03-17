export type ItrfProductsByType = {
  [key: string]: {
    id: number;
    type: string;
    name: string;
    price: number;
    discountPrice: number;
    image: string;
    dateCreated: Date;
    propose?: boolean;
  }[];
};

export type ItrfProduct = {
  id: number;
  name: string;
  type: string;
  price: string;
  discountPrice: string;
  image: string;
  dateCreated: Date;
  status?: string;
  propose?: boolean;
  brand?: string;
};

export type ItrfProductType = 'coffee' | 'accessory' | 'merch' | 'black_fox';

export type ItrfGetQuery = {
  ukrLang: string;
  type?: ItrfProductType;
  name?: string;
};
