import { NextFunction, Request, Response } from 'express';

import updateProductData from '../../utils/updateProductData';

import { RpsrClients } from '../../data/repositories/RpsrClients';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';

const clients = new RpsrClients();

export class CtrlBasket {
  async getBasket(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.query;
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string);

      const [{ basket }] = await clients.getBasket(+id);

      let results: ItrfProductsInformation[] = [];
      if (basket && Array.isArray(basket) && basket.length > 0) {
        //we update the price of the product in the basket
        results = await updateProductData(basket, ukrLang);
      }

      const typedDataResponse: TypedDataResponse<ItrfProductsInformation[]> = {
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

  async updateBasket(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.body;
      const basket = req.body.basket as ItrfProductsInformation[];

      await clients.updateBasket(+id, basket);

      const typedDataResponse: TypedDataResponse<string> = {
        message: 'Update basket successful',
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDataInBasket(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string);
      const basket = req.body.basket as ItrfProductsInformation[] | {} | null;

      let results: ItrfProductsInformation[] = [];
      if (basket && Array.isArray(basket) && basket.length > 0) {
        //we update the price of the product in the basket
        results = await updateProductData(basket, ukrLang);
      }

      const typedDataResponse: TypedDataResponse<ItrfProductsInformation[]> = {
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
}
