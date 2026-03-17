export type ItrfCoffeeDetails = {
  id: number;
  name: string;
  price: string;
  discountPrice: string;
  weight: number;
  image: string;
  stockQuantity: number;
  mapImage: string;
  descriptionTable: string;
  description: string;
  grind: string;
  dependentProducts: IDependentProducts[];
};
export interface IDependentProducts {
  id: number;
  parentId: number;
  name: string;
  price: string;
  discountPrice: string;
  weight: number;
  image: string;
  stockQuantity: number;
  type: 'coffee' | 'accessory' | 'merch' | 'black_fox';
  participateInPromotion: boolean;
}

export type ItrfCoffeeBrand =
  | 'Фунт Кави'
  | 'TBB'
  | 'ПУСК'
  | 'Brew Bag'
  | 'Coffee Caps'
  | 'Extra Lot';

export type ItrfAccessoryDetails = {
  id: number;
  name: string;
  price: string;
  discountPrice: string;
  weight: number;
  image: string;
  stockQuantity: number;
  type: string;
  description: string;
  dependentProducts: IDependentProducts[];
};

export type ItrfBlackFox = {
  drink: {
    id: number;
    name: string;
    price: string;
    discountPrice: string;
    weight: number;
    image: string;
    stockQuantity: number;
    type: string;
    description: string;
  };
  description: {
    description: string;
    title: string;
    quantityDrinks: number;
  };
  drinksList: {
    id: number;
    name: string;
  }[];
};
export type ItrfBlackFoxDetails = {
  id: number;
  name: string;
  price: string;
  discountPrice: string;
  weight: number;
  image: string;
  stockQuantity: number;
  type: string;
  description: string;
};

export type ItrfMerchDetails = {
  id: number;
  name: string;
  price: string;
  discountPrice: string;
  weight: number;
  image: string;
  stockQuantity: number;
  type: string;
  sizeAndQuantity: { [key: string]: number };
  descriptionHeader: string;
  descriptionBody: string;
  dependentProducts: IDependentProducts[];
};

export type ItrfResults = {
  details: ItrfDetails;
  imgInterestingInfo: string[];
  customDetails: {
    [key: string]: any;
  } | null;
};

export type ItrfDetails =
  | ItrfCoffeeDetails
  | ItrfMerchDetails
  | ItrfAccessoryDetails
  | ItrfBlackFox;

export type BaseDetails = {
  id: number;
  name: string;
  price: string;
  discountPrice: string;
  type: 'coffee' | 'accessory' | 'merch' | 'black_fox';
  stockQuantity: number;
  image: string;
  weight: number;
  participateInPromotion: boolean;
};
export type ProductWithDetails = BaseDetails & {
  description?: string;
  brand?: ItrfCoffeeBrand | string;
  sizeAndQuantity?: { [key: string]: number } | null;
  descriptionHeader?: string;
};
