import { NextFunction, Request, Response } from 'express';

import { splitOnChunks } from '../../utils/chunkUtils';
import updateProductData from '../../utils/updateProductData';

import { RpsrOrders } from '../../data/repositories/RpsrOrders';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';
import { IClientOrders } from '../../interfaces/clients/ItrfOrders';

const rpsrOrders = new RpsrOrders();

export class CtrlClientOrders {
  async getLatestOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const { clientId } = req.query;

      const latestClientOrder = await rpsrOrders.getLatestClientOrder(
        +clientId,
      );
      if (!latestClientOrder[0]) {
        res.status(200).json({
          status: 'success',
          data: null,
        });

        return;
      }
      const [{ date, products }] = latestClientOrder;
      const updateProducts = await updateProductData(products, ukrLang);

      const results = { date, products: updateProducts };

      const typedDataResponse: TypedDataResponse<{
        date: string;
        products: ItrfProductsInformation[];
      }> = {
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

  async getOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const { clientId } = req.query;
      const limit = req.query?.limit ? +req.query.limit : 100;
      const page = req.query?.page ? +req.query.page : 1;

      const clientOrders = await rpsrOrders.getClientOrders(+clientId, limit, page);
      if (!clientOrders[0]) {
        res.status(200).json({
          status: 'success',
          data: null,
        });

        return;
      }

      const chunkSize = 10;
      const chunks = splitOnChunks(clientOrders, chunkSize);

      const updatedOrders: IClientOrders[] = [];

      for (const chunk of chunks) {
        const orderPromises = chunk.map(async ({ date, products }) => {
          const updateProducts = await updateProductData(products, ukrLang);
          return { date, products: updateProducts };
        });

        const updatedChunk = await Promise.all(orderPromises);
        updatedOrders.push(...updatedChunk);
      }

      const typedDataResponse: TypedDataResponse<IClientOrders[]> = {
        results: updatedOrders,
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
