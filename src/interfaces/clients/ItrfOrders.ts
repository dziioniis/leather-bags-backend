import { ItrfProductsInformation } from "../orders/ItrfOrder";

export type IClientOrders = {
  date: string;
  products: ItrfProductsInformation[];
};