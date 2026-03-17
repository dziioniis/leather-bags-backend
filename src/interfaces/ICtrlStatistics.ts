import { ItrfProductsInformation } from './orders/ItrfOrder';

export interface IOrdersForStatisticsData {
  cost: string;
  products: ItrfProductsInformation[];
  clientData: {
    clientId: number | null;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    dateCreated: string | null;
  };
  dateCreated: string;
}

export interface IClientOrder {
  clientId: number | null;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  dateCreated: string | null;
  orders: {
    cost: string;
    products: ItrfProductsInformation[];
    dateCreated: string;
  }[];
}

export interface IClientsBySearchData {
  id: number;
  email: string;
  dateCreated: string;
  firstName?: string;
  lastName?: string;
}

export interface IGetGeneralData {
  sum: number;
  averageBill: string;
  numberOfOrders: number;
  numberOfProductUnits: number;
  ordersByAuthorizedUser: number;
  ordersByUnauthorizedUser: number;
  prepaidCount: number;
  postpaidCount: number;
}

export interface IGetProductsByCategory {
  coffee: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
    mostPopularProduct: string;
    grindingDetails: {
      [key: string]: {
        [key: string]: number;
      };
    };
  };
  accessory: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
    mostPopularProduct: string;
  };
  blackFox: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
    mostPopularProduct: string;
  };
  merch: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
    mostPopularProduct: string;
  };
}
export interface IGetProductsByCategoryStatisticData {
  coffee: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
  };
  accessory: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
  };
  blackFox: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
    drinks: ItrfProductsInformation[];
  };
  merch: {
    sum: number;
    numberOfproductUnits: number;
    products: ItrfProductsInformation[];
  };
}

export interface IGetProductsInCategory {
  category: 'all' | 'coffee' | 'accessory' | 'blackFox' | 'merch';
  sum: string;
  // numberOfproductUnits: number;
  products: {
    name: string;
    quantity: number;
    sum: string;
  }[];
  grindingDetails?: {
    [key: string]: {
      [key: string]: number;
    };
  };
}
