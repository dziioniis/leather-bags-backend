import { NextFunction, Request, Response } from 'express';
import { addContext } from 'try-catch-cloud/express';

import {
  IGetOrdersForStatistics,
  RpsrOrders,
} from '../data/repositories/RpsrOrders';

import { TypedDataResponse } from '../interfaces/ItrfCtrl';
import {
  IClientOrder,
  IGetGeneralData,
  IGetProductsByCategory,
  IGetProductsByCategoryStatisticData,
  IGetProductsInCategory,
  IOrdersForStatisticsData,
} from '../interfaces/ICtrlStatistics';
import { ItrfProductsInformation } from '../interfaces/orders/ItrfOrder';
import { RpsrPromoCodes } from '../data/repositories/promotions/RpsrPromoCodes';

const rpsrOrders = new RpsrOrders();
const rpsrPromoCodes = new RpsrPromoCodes();

export interface IOrdersData {
  cost: string;
  products: ItrfProductsInformation[];
  dateCreated: string;
  clientId: number;
}

export class CtrlStatistics {
  public async getOrdersForStatistics(
    req: Request<
      {},
      {},
      {},
      {
        startDate?: string;
        endDate?: string;
        clientId?: string;
        email?: string;
      }
    >,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { startDate, endDate, clientId, email } = req.query;

      const query: IGetOrdersForStatistics = {
        startDate: startDate ? +startDate : undefined,
        endDate: endDate ? +endDate : undefined,
        clientId: clientId ? +clientId : undefined,
        email: email ? email : undefined,
      };
      const data = await rpsrOrders.getOrdersForStatistics(query);

      const results = data.map(el => {
        const result: IOrdersForStatisticsData = {
          cost: el.cost,
          products: el.products || [],
          clientData: {
            clientId: el.clientId || null,
            firstName: el.deliveryJson?.firstName || '',
            lastName: el.deliveryJson?.lastName || '',
            email: el.deliveryJson?.email || '',
            phone: el.deliveryJson?.phone || '',
            dateCreated: el.clientDateCreated,
          },
          dateCreated: el.dateCreated,
        };
        return result;
      });

      const typedDataResponse: TypedDataResponse<IOrdersForStatisticsData[]> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getClientsForStatistics(
    req: Request<
      {},
      {},
      {},
      {
        startDate?: string;
        endDate?: string;
        email?: string;
        clientId?: string;
      }
    >,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { startDate, endDate, email, clientId } = req.query;

      const query: IGetOrdersForStatistics = {
        startDate: startDate ? +startDate : undefined,
        endDate: endDate ? +endDate : undefined,
        email: email ? email : undefined,
        clientId: clientId ? +clientId : undefined,
      };
      const ordersData = await rpsrOrders.getOrdersForStatistics(query);

      // Grouping orders by email
      const ordersByEmail: { [email: string]: IClientOrder } = {};

      ordersData.forEach(order => {
        const email = order.email || 'unknown';
        if (!ordersByEmail[email]) {
          ordersByEmail[email] = {
            clientId: order.clientId,
            firstName: order.deliveryJson?.firstName || '',
            lastName: order.deliveryJson?.lastName || '',
            phone: order.deliveryJson?.phone || '',
            email: order?.email || '',
            dateCreated: order?.clientDateCreated,
            orders: [],
          };
        }
        ordersByEmail[email].orders.push({
          cost: order.cost,
          products: order.products,
          dateCreated: order.dateCreated,
        });
      });

      const results: IClientOrder[] = Object.values(ordersByEmail);

      const typedDataResponse: TypedDataResponse<IClientOrder[]> = {
        results,
      };

      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getGeneralData(
    req: Request<{}, {}, {}, { startDate?: string; endDate?: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      addContext(req, { method: 'CtrlStatistics/getGeneralData' });
      const { startDate, endDate } = req.query;

      const query: IGetOrdersForStatistics = {
        startDate: startDate ? +startDate : undefined,
        endDate: endDate ? +endDate : undefined,
      };
      const ordersData = await rpsrOrders.getOrdersByDate(query);

      const numberOfOrders = ordersData.length;
      addContext(req, { reduce: 'statisticData from ordersData' });
      const statisticData = ordersData.reduce(
        (acc, el) => {
          acc.sum += +el.cost;

          if (el.products) {
            el.products.forEach(product => {
              acc.numberOfProductUnits += +product.quantity;
            });
          }

          if (el.clientId) {
            acc.ordersByAuthorizedUser += 1;
          } else {
            acc.ordersByUnauthorizedUser += 1;
          }

          if (el.paymentId) {
            acc.prepaidCount += 1;
          } else {
            acc.postpaidCount += 1;
          }

          return acc;
        },
        {
          sum: 0,
          numberOfProductUnits: 0,
          ordersByAuthorizedUser: 0,
          ordersByUnauthorizedUser: 0,
          prepaidCount: 0,
          postpaidCount: 0,
        },
      );

      const results: IGetGeneralData = {
        sum: statisticData.sum,
        averageBill:
          statisticData.sum && numberOfOrders
            ? (statisticData.sum / numberOfOrders).toFixed(2)
            : '0.00',
        numberOfOrders,
        numberOfProductUnits: statisticData.numberOfProductUnits,
        ordersByAuthorizedUser: statisticData.ordersByAuthorizedUser,
        ordersByUnauthorizedUser: statisticData.ordersByUnauthorizedUser,
        prepaidCount: statisticData.prepaidCount,
        postpaidCount: statisticData.postpaidCount,
      };

      const typedDataResponse: TypedDataResponse<IGetGeneralData> = {
        results,
      };

      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error: any) {
      next(error);
    }
  }

  public async getProductsByCategory(
    req: Request<{}, {}, {}, { startDate?: string; endDate?: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { startDate, endDate } = req.query;

      const query: IGetOrdersForStatistics = {
        startDate: startDate ? +startDate : undefined,
        endDate: endDate ? +endDate : undefined,
      };
      const ordersData = await rpsrOrders.getOrdersByDate(query);

      const statisticData = this.sortProductsByCategory(ordersData);

      const results = {
        coffee: {
          sum: statisticData.coffee.sum,
          numberOfproductUnits: statisticData.coffee.numberOfproductUnits,
          products: statisticData.coffee.products,
          mostPopularProduct: this.findMostPopularProduct(
            statisticData.coffee.products,
          ),
          grindingDetails: this.getGrindingDetails(
            statisticData.coffee.products,
          ),
        },
        accessory: {
          sum: statisticData.accessory.sum,
          numberOfproductUnits: statisticData.accessory.numberOfproductUnits,
          products: statisticData.accessory.products,
          mostPopularProduct: this.findMostPopularProduct(
            statisticData.accessory.products,
          ),
        },
        blackFox: {
          sum: statisticData.blackFox.sum,
          numberOfproductUnits: statisticData.blackFox.numberOfproductUnits,
          products: statisticData.blackFox.products,
          mostPopularProduct: this.findMostPopularProduct(
            statisticData.blackFox.drinks,
          ),
        },
        merch: {
          sum: statisticData.merch.sum,
          numberOfproductUnits: statisticData.merch.numberOfproductUnits,
          products: statisticData.merch.products,
          mostPopularProduct: this.findMostPopularProduct(
            statisticData.merch.products,
          ),
        },
      };

      const typedDataResponse: TypedDataResponse<IGetProductsByCategory> = {
        results,
      };

      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error: any) {
      next(error);
    }
  }

  public async getProductsInCategory(
    req: Request<
      { category: string },
      {},
      {},
      { startDate?: string; endDate?: string }
    >,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const category = req.params.category as
        | 'all'
        | 'coffee'
        | 'accessory'
        | 'blackFox'
        | 'merch';
      const { startDate, endDate } = req.query;

      if (
        !['all', 'coffee', 'accessory', 'blackFox', 'merch'].includes(category)
      ) {
        return res
          .status(400)
          .json({ status: 'error', message: 'Invalid category' });
      }

      const query: IGetOrdersForStatistics = {
        startDate: startDate ? +startDate : undefined,
        endDate: endDate ? +endDate : undefined,
      };
      const ordersData = await rpsrOrders.getOrdersByDate(query);

      const statisticData = this.sortProductsByCategory(ordersData);

      let results: IGetProductsInCategory;
      if (category !== 'all') {
        results = {
          category,
          sum: statisticData[category].sum.toFixed(2),
          // numberOfproductUnits: statisticData[category].numberOfproductUnits,
          products:
            category !== 'blackFox'
              ? this.combineProducts(statisticData[category].products)
              : this.combineProducts(statisticData.blackFox.drinks),
        };
      } else {
        results = {
          category,
          sum: (
            statisticData.accessory.sum +
            statisticData.blackFox.sum +
            statisticData.coffee.sum +
            statisticData.merch.sum
          ).toFixed(2),
          products: this.combineProducts(
            statisticData.accessory.products,
          ).concat(
            this.combineProducts(statisticData.coffee.products),
            this.combineProducts(statisticData.merch.products),
            this.combineProducts(statisticData.blackFox.drinks),
          ),
        };
      }
      // const results: IGetProductsInCategory = {
      //   category,
      //   sum: statisticData[category].sum.toFixed(2),
      //   // numberOfproductUnits: statisticData[category].numberOfproductUnits,
      //   products:
      //     category !== 'blackFox'
      //       ? this.combineProducts(statisticData[category].products)
      //       : this.combineProducts(statisticData.blackFox.drinks),
      // };

      if (category === 'coffee') {
        results.grindingDetails = this.getGrindingDetails(
          statisticData.coffee.products,
        );
      }

      const typedDataResponse: TypedDataResponse<IGetProductsInCategory> = {
        results,
      };

      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error: any) {
      next(error);
    }
  }
  public async getPromoCodes(req: Request<{ category: string }, {}, {}, { startDate?: string; endDate?: string }>, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query;

      const query: IGetOrdersForStatistics = {
        startDate: startDate ? +startDate : undefined,
        endDate: endDate ? +endDate : undefined,
      };

      const orders = await rpsrOrders.getOrdersForStatistics(query);
      const codes = (await rpsrPromoCodes.getAllCodes()).map(({ code }) => code);

      const ordersResult = orders.reduce((acc, order) => {
        const { products } = order;
        if (products) {
          const res = this.getPromoCodeProducts(codes, products);
          if (res.length > 0) {
            const { promoCode } = res[0];
            const exists = acc[promoCode];
            if (exists) {
              acc[promoCode].count = exists.count + 1;
              const { firstName, lastName, email } = order.deliveryJson;
              const existsUser = acc[promoCode].users.find((user) => user.email.replace(/\s+/g, "") === email.replace(/\s+/g, "")
                && user.firstName.replace(/\s+/g, "") === firstName.replace(/\s+/g, "")
                && user.lastName.replace(/\s+/g, "") === lastName.replace(/\s+/g, ""));
              if (existsUser) existsUser.count = existsUser.count + 1;
              else acc[promoCode].users.push({
                firstName: order.deliveryJson.firstName,
                lastName: order.deliveryJson.lastName,
                email,
                count: 1
              });
              acc[promoCode].totalPrice = exists.totalPrice + this.getProductsPrice(res);
            }
            else acc[promoCode] = {
              count: 1,
              users: [{
                firstName: order.deliveryJson.firstName,
                lastName: order.deliveryJson.lastName,
                email: order.deliveryJson.email,
                count: 1
              }],
              totalPrice: this.getProductsPrice(res),
              promoCode: promoCode
            };
          }
        }
        return acc;
      }, {});
      res.status(200).json({
        status: 'success',
        data: Object.values(ordersResult)
      });
    }
    catch (error: any) {
      next(error)
    }
  }
  private getProductsPrice(products: ItrfProductsInformation[]) {
    return products.reduce((total, product) => {
      const price = parseFloat(product.price) || 0;
      const quantity = parseInt(product.quantity) || 0;
      return total + price * quantity;
    }, 0);
  }
  private getPromoCodeProducts(codes: string[], products: ItrfProductsInformation[], discountedProducts: ItrfProductsInformation[] = []) {
    products.map((product) => {
      if (product.promoCode && codes.includes(product.promoCode)) discountedProducts.push(product);
      if (product.drinks) discountedProducts = this.getPromoCodeProducts(codes, product.drinks, discountedProducts);
    });
    return discountedProducts;
  }
  private sortProductsByCategory(
    ordersData: IOrdersData[],
  ): IGetProductsByCategoryStatisticData {
    const result = ordersData.reduce(
      (acc: IGetProductsByCategoryStatisticData, el) => {
        if (el.products) {
          el.products.forEach(product => {
            const { discount, price, quantity } = product;
            switch (product.type) {
              case 'coffee':
                acc.coffee.products.push(product);
                acc.coffee.numberOfproductUnits += +quantity;
                acc.coffee.sum += this.getSumProducts(
                  +discount,
                  +price,
                  +quantity,
                );
                break;

              case 'accessory':
                acc.accessory.products.push(product);
                acc.accessory.numberOfproductUnits += +quantity;
                acc.accessory.sum += this.getSumProducts(
                  +discount,
                  +price,
                  +quantity,
                );
                break;

              case 'black_fox':
                acc.blackFox.products.push(product);
                acc.blackFox.numberOfproductUnits += +quantity;
                acc.blackFox.sum += this.getSumProducts(
                  +discount,
                  +price,
                  +quantity,
                );
                product.drinks.forEach(drink => {
                  drink.discount = product.discount;
                  acc.blackFox.drinks.push(drink);
                });
                break;

              case 'merch':
                acc.merch.products.push(product);
                acc.merch.numberOfproductUnits += +quantity;
                acc.merch.sum += this.getSumProducts(
                  +discount,
                  +price,
                  +quantity,
                );
                break;

              default:
                break;
            }
          });
        }

        return acc;
      },
      {
        coffee: {
          sum: 0,
          numberOfproductUnits: 0,
          products: [],
        },
        accessory: { sum: 0, numberOfproductUnits: 0, products: [] },
        blackFox: {
          sum: 0,
          numberOfproductUnits: 0,
          products: [],
          drinks: [],
        },
        merch: { sum: 0, numberOfproductUnits: 0, products: [] },
      },
    );

    return result;
  }

  private getSumProducts(
    discount: number,
    price: number,
    quantity: number,
  ): number {
    const productPrice = discount ? (+price * (100 - +discount)) / 100 : +price;
    const sum = productPrice * +quantity;
    return sum;
  }

  private mergeAndCountProducts(products: ItrfProductsInformation[]): {
    [name: string]: number;
  } {
    const mergedProducts: { [name: string]: number } = {};

    products.forEach(product => {
      const name = product.name;
      const quantity = parseInt(product.quantity);

      if (mergedProducts[name]) {
        mergedProducts[name] += quantity;
      } else {
        mergedProducts[name] = quantity;
      }
    });

    return mergedProducts;
  }

  private findMostPopularProduct(
    products: ItrfProductsInformation[],
  ): string | undefined {
    const mergedProducts = this.mergeAndCountProducts(products);

    // Преобразуем объект в массив пар ключ-значение
    const productList = Object.entries(mergedProducts);

    // Сортируем товары по количеству продаж
    productList.sort((a, b) => {
      return parseInt(b[1].toString()) - parseInt(a[1].toString());
    });

    // Возвращаем название самого популярного товара
    return productList[0] ? productList[0][0] : undefined;
  }

  private combineProducts(
    products: ItrfProductsInformation[],
  ): { name: string; quantity: number; sum: string }[] {
    const combinedProducts: {
      [key: string]: { name: string; quantity: number; sum: number };
    } = {};

    products.forEach(product => {
      const { name, quantity, discount, price } = product;
      const sum = this.getSumProducts(+discount, +price, +quantity);

      if (combinedProducts[name]) {
        combinedProducts[name].quantity += +quantity;
        combinedProducts[name].sum += sum;
      } else {
        combinedProducts[name] = { name, quantity: +quantity, sum };
      }
    });

    const combinedProductsArray = Object.entries(combinedProducts).map(
      ([name, { name: productName, quantity, sum }]) => ({
        name: productName,
        quantity,
        sum: sum.toFixed(2),
      }),
    );

    return combinedProductsArray;
  }

  private getGrindingDetails(products: ItrfProductsInformation[]) {
    const statistics: { [key: string]: { [key: string]: number } } = {};

    products.forEach(product => {
      if (!product.details) {
        return;
      }

      const parts = product.details.split('\n');

      parts.forEach(part => {
        const [type, detail] = part.trim().split(' - ');
        if (!statistics[type]) {
          statistics[type] = {};
        }
        statistics[type][detail] = (statistics[type][detail] || 0) + 1;
      });
    });

    return statistics;
  }
}
